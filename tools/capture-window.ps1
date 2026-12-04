<#
.SYNOPSIS
  Saves a screenshot of one window (for example the Unity Editor), or a region of it, as a PNG for a lesson's image
  section. Windows only; uses the window's visible frame, so no desktop shows around it.

.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File tools/capture-window.ps1 -Title "Unity 6" -Out assets/images/unity/editor-layout.png
  Captures the first window whose title contains "Unity 6" (the Unity Editor's title ends with the Unity version).

.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File tools/capture-window.ps1 -Title "Unity 6" -Crop 1180,90,420,640 -Out assets/images/unity/inspector.png
  Captures a region of that window: x, y, width and height in pixels, measured from the window's top-left corner.

.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File tools/capture-window.ps1 -Title "UnityAtlasShots" -Render -Popup -Out assets/images/unity/menu.png
  Renders the window itself instead of copying the screen, so windows on top of it (such as the Claude app during
  computer use) are left out, and draws the program's open menus and drop-downs at their places.

.NOTES
  -List prints the processes with a window and the window size, without titles; -List -Titles adds the titles
  (they can contain private information, such as file names and browser tabs).
  -Render draws the window with PrintWindow (PW_RENDERFULLCONTENT), which includes GPU-drawn views such as Unity's
  Scene and Game views and needs no focus change. -Popup (with -Render) adds the other visible top-level windows of the
  same process that overlap it: Unity's menus, drop-downs and floating windows are separate windows.
  Wider captures are scaled down to -MaxWidth pixels (default 1600) so lesson images stay small.
#>
param(
  [string]$Title,
  [string]$Out,
  [string]$Crop,                      # "x,y,width,height" inside the window
  [int]$MaxWidth = 1600,
  [switch]$List,
  [switch]$Titles,
  [switch]$Render,                    # PrintWindow instead of a copy of the screen
  [switch]$Popup                      # with -Render: draw the process's menus and other windows on top
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class CaptureWin {
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int cmd);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr h, int attr, out RECT r, int size);
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint flags);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  public delegate bool EnumProc(IntPtr h, IntPtr p);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc f, IntPtr p);
  public static RECT Frame(IntPtr h) {
    RECT r;
    // DWMWA_EXTENDED_FRAME_BOUNDS (9): the visible frame, without the invisible resize borders of GetWindowRect
    if (DwmGetWindowAttribute(h, 9, out r, Marshal.SizeOf(typeof(RECT))) != 0) GetWindowRect(h, out r);
    return r;
  }
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, System.Text.StringBuilder s, int max);
  // The first visible top-level window whose title contains the text (any case), front to back.
  public static IntPtr FindTitled(string part) {
    IntPtr found = IntPtr.Zero;
    EnumWindows((h, p) => {
      if (!IsWindowVisible(h)) return true;
      var s = new System.Text.StringBuilder(512);
      GetWindowText(h, s, 512);
      if (s.ToString().IndexOf(part, StringComparison.OrdinalIgnoreCase) < 0) return true;
      found = h; return false;
    }, IntPtr.Zero);
    return found;
  }
  public static uint ProcessOf(IntPtr h) { uint q; GetWindowThreadProcessId(h, out q); return q; }
  // The visible top-level windows of a process, front to back.
  public static System.Collections.Generic.List<IntPtr> ProcessWindows(uint pid) {
    var list = new System.Collections.Generic.List<IntPtr>();
    EnumWindows((h, p) => { uint q; GetWindowThreadProcessId(h, out q); if (q == pid && IsWindowVisible(h)) list.Add(h); return true; }, IntPtr.Zero);
    return list;
  }
}
"@
# Renders a window into a bitmap the size of its visible frame (PW_RENDERFULLCONTENT = 2).
function Get-WindowBitmap([IntPtr]$hw) {
  $wr = New-Object CaptureWin+RECT
  [CaptureWin]::GetWindowRect($hw, [ref]$wr) | Out-Null
  $fr = [CaptureWin]::Frame($hw)
  $all = New-Object System.Drawing.Bitmap ($wr.Right - $wr.Left), ($wr.Bottom - $wr.Top)
  $ga = [System.Drawing.Graphics]::FromImage($all)
  $hdc = $ga.GetHdc()
  [CaptureWin]::PrintWindow($hw, $hdc, 2) | Out-Null
  $ga.ReleaseHdc($hdc); $ga.Dispose()
  $vis = New-Object System.Drawing.Bitmap ($fr.Right - $fr.Left), ($fr.Bottom - $fr.Top)
  $gv = [System.Drawing.Graphics]::FromImage($vis)
  $gv.DrawImage($all, -($fr.Left - $wr.Left), -($fr.Top - $wr.Top))
  $gv.Dispose(); $all.Dispose()
  return $vis
}
[CaptureWin]::SetProcessDPIAware() | Out-Null     # real pixels on scaled (high-DPI) displays

$windows = Get-Process | Where-Object { $_.MainWindowHandle -ne [IntPtr]::Zero -and $_.MainWindowTitle }
if ($List) {
  foreach ($p in $windows) {
    $r = [CaptureWin]::Frame($p.MainWindowHandle)
    $line = '{0,-28} {1,5} x {2,-5}' -f $p.ProcessName, ($r.Right - $r.Left), ($r.Bottom - $r.Top)
    if ($Titles) { $line += '  ' + $p.MainWindowTitle }
    $line
  }
  exit 0
}
if (-not $Title -or -not $Out) { throw 'Give -Title (part of the window title) and -Out (a .png path), or -List.' }

$p = $windows | Where-Object { $_.MainWindowTitle -like "*$Title*" } | Select-Object -First 1
if ($p) { $h = $p.MainWindowHandle; $procId = [uint32]$p.Id }
else {
  # While a menu is open, the process's main window can be the menu itself, which has no title: search every window.
  $h = [CaptureWin]::FindTitled($Title)
  if ($h -eq [IntPtr]::Zero) { throw "No open window has '$Title' in its title. Run with -List -Titles to see the windows." }
  $procId = [CaptureWin]::ProcessOf($h)
}
if ([CaptureWin]::IsIconic($h)) { [CaptureWin]::ShowWindow($h, 9) | Out-Null }   # SW_RESTORE a minimised window
if (-not $Render) {
  [CaptureWin]::SetForegroundWindow($h) | Out-Null
  Start-Sleep -Milliseconds 500                                                 # let it repaint in front
}

$r = [CaptureWin]::Frame($h)
$x = $r.Left; $y = $r.Top; $w = $r.Right - $r.Left; $hh = $r.Bottom - $r.Top
$cx = 0; $cy = 0
if ($Crop) {
  $c = @($Crop -split '[,\s]+' | Where-Object { $_ } | ForEach-Object { [int]$_ })
  if ($c.Count -ne 4) { throw '-Crop takes four numbers: x,y,width,height (relative to the window).' }
  $cx = $c[0]; $cy = $c[1]
  $x += $c[0]; $y += $c[1]; $w = [Math]::Min($c[2], $w - $c[0]); $hh = [Math]::Min($c[3], $hh - $c[1])
}
if ($w -le 0 -or $hh -le 0) { throw "Nothing to capture: the region is $w x $hh pixels." }

$bmp = New-Object System.Drawing.Bitmap $w, $hh
$g = [System.Drawing.Graphics]::FromImage($bmp)
if ($Render) {
  $main = Get-WindowBitmap $h
  $g.DrawImage($main, -$cx, -$cy)
  $main.Dispose()
  if ($Popup) {
    $others = @([CaptureWin]::ProcessWindows($procId) | Where-Object { $_ -ne $h })
    [array]::Reverse($others)                                                   # back to front, so the front one ends on top
    foreach ($o in $others) {
      $or = [CaptureWin]::Frame($o)
      if ($or.Right -le $r.Left -or $or.Left -ge $r.Right -or $or.Bottom -le $r.Top -or $or.Top -ge $r.Bottom) { continue }
      $ob = Get-WindowBitmap $o
      $g.DrawImage($ob, $or.Left - $r.Left - $cx, $or.Top - $r.Top - $cy)
      $ob.Dispose()
    }
  }
} else {
  $g.CopyFromScreen($x, $y, 0, 0, $bmp.Size)
}
$g.Dispose()
if ($w -gt $MaxWidth) {                                                        # scale down, keeping the shape
  $nw = $MaxWidth; $nh = [int][Math]::Round($hh * $MaxWidth / $w)
  $small = New-Object System.Drawing.Bitmap $nw, $nh
  $g2 = [System.Drawing.Graphics]::FromImage($small)
  $g2.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g2.DrawImage($bmp, 0, 0, $nw, $nh)
  $g2.Dispose(); $bmp.Dispose(); $bmp = $small
}
$full = if ([System.IO.Path]::IsPathRooted($Out)) { $Out } else { Join-Path (Get-Location).Path $Out }
$full = [System.IO.Path]::GetFullPath($full)
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $full) | Out-Null
$bmp.Save($full, [System.Drawing.Imaging.ImageFormat]::Png)
'{0}: {1} x {2} pixels, {3:N0} KB' -f $Out, $bmp.Width, $bmp.Height, ((Get-Item $full).Length / 1KB)
$bmp.Dispose()
