# Fixing error marks that land away from the code

Fixed in Unity Atlas on 14 December 2026. ML Atlas, and any other course built on this engine, has the same bug. This
guide makes the same fix there. Line numbers differ between the projects, so each step says what to search for.

## What the learner sees

In a practice problem, the editor marks an error by turning one line number red, and the error box below shows
"Line N:" with that line's code.

- The red number sits beside the wrong line, often a blank one. The further down the code, the further off it is, and
  the cursor drifts away from the text too.
- An `if`, `for`, `def` or `try` with nothing under it is marked on a blank line or on the next statement, not on the
  line that needs the block. If nothing follows it, nothing is marked.
- After the learner edits the code, the old mark stays on its old line number.
- Sometimes the error box prints another line's code, or none.
- The editor font size in Progress & Sync changes the line numbers, but not the code you see.

## Why

1. **Two sizes in one editor.** The editor draws the code twice: a transparent `textarea` to type in, and under it a
   highlighted `<pre class="editor-hl hl">` that you see. That `pre` also matches the lesson code-block rule `pre.hl`,
   which is more specific than `.editor-hl`. So the visible code took the code-block size (`0.85rem`, line height
   `1.55`), while the textarea and the line numbers took the editor size (14px, 22px lines by default). Each line
   drifted a little further: in 15 lines, the mark for line 11 sat beside line 12, and at a 20px font it was about 8
   lines off.
2. **Python's line for a missing block.** Python reports a missing indented block at the next token: a blank line, the
   next statement, or past the end. `_mla_err` passed that number on unchanged. It also read the code lines with
   `str.splitlines()`, which splits at characters that Python and the editor do not count as line breaks (a form feed,
   U+2028), so the box could show another line's code.
3. **A mark that outlives its code.** The problem view kept the mark after the code was edited.

## Step 1: the stylesheet (`css/app.css`)

First check that ML Atlas has this cause: in `js/views/editor.js` the overlay is `<pre class="editor-hl hl" ...>`, and
`css/app.css` has a `pre.hl { ... font-size: ...; line-height: ...; }` rule.

Search for `.editor-hl, .editor-input {`. There are two rules:

```css
.editor-hl, .editor-input { margin: 0; border: 0; padding: 12px 14px; font: inherit; /* ...rest unchanged */ }
.editor-hl { overflow: hidden; pointer-events: none; color: var(--code-text); background: transparent; padding-right: 64px; padding-bottom: 64px; }
```

Put `.editor ` in front of each selector, keep every declaration as it is, and add the comment:

```css
/* The highlighted text, the transparent textarea and the gutter must share one font size, line height and padding, or the
   caret and the error mark drift away from the text. ".editor" puts these rules above "pre.hl", which the overlay also matches. */
.editor .editor-hl, .editor .editor-input { margin: 0; border: 0; padding: 12px 14px; font: inherit; /* ...rest unchanged */ }
.editor .editor-hl { overflow: hidden; pointer-events: none; color: var(--code-text); background: transparent; padding-right: 64px; padding-bottom: 64px; }
```

If ML Atlas's selectors differ, the rule to keep is this: the overlay `pre`, the `textarea` and the gutter rows must
have the same font size, line height and padding. Check them in the browser's computed styles. Also look for a rule
more specific than `.editor .editor-hl`, such as `[data-style="classic"] pre.hl`, that sets a font size or padding.
Unity Atlas has none.

The visible change: the code in the editor grows slightly, to the editor size (14px by default), and now follows the
font size setting. The same line also fixes the editor that opens when you press Edit on a lesson's code sample.

## Step 2: the Python harness (`js/engines/python.js`)

The Python code is in the `HARNESS` string near the top of the file. Find `def _mla_err(e):`. Before the fix it reads:

```python
def _mla_err(e):
    lines = _MLA_SRC.splitlines()
    ...
    if isinstance(e, SyntaxError):
        if e.filename in ('<your code>', None):
            line_no = e.lineno
            code = (e.text or '').rstrip('\n').strip()
            if code:
                out.append('  Line ' + str(e.lineno) + ':\n    ' + code)
```

Add `_mla_code_line` just above it, and change `_mla_err` so that it reads as follows (the lines between are
unchanged):

```python
def _mla_code_line(lines, e):
    # The line a SyntaxError in the learner's code is about, always one with code. Python reports a missing indented
    # block at the next token (a blank line, the next statement or the end of the file), but its message names the line
    # that needs the block. Any other error on a blank line or past the end moves up to the nearest line with code.
    n = e.lineno
    head, sep, tail = str(e.msg).rpartition(' on line ')
    if sep and head.startswith('expected an indented block') and tail.isdigit():
        n = int(tail)
    if not n or n < 1:
        return None
    n = min(n, len(lines))
    if lines[n - 1].strip():
        return n
    for k in range(n - 1, 0, -1):
        s = lines[k - 1].strip()
        if s and not s.startswith('#'):
            return k
    return None

def _mla_err(e):
    # Lines split as Python and the editor count them: str.splitlines() also splits at form feeds, U+2028 and other
    # separators, which would show the wrong line's code.
    lines = _MLA_SRC.replace('\r\n', '\n').replace('\r', '\n').split('\n')
    out = []
    line_no = None
    tb = traceback.extract_tb(e.__traceback__) if e.__traceback__ is not None else []
    for f in [f for f in tb if f.filename == '<your code>'][-6:]:
        code = lines[f.lineno - 1].strip() if f.lineno and 0 < f.lineno <= len(lines) else ''
        out.append('  Line ' + str(f.lineno) + ', in ' + f.name + ((':\n    ' + code) if code else ''))
        line_no = f.lineno
    if isinstance(e, SyntaxError):
        if e.filename in ('<your code>', None) and e.lineno:
            line_no = _mla_code_line(lines, e)
            code = lines[line_no - 1].strip() if line_no else ''
            if code:
                out.append('  Line ' + str(line_no) + ':\n    ' + code)
        msg = type(e).__name__ + ': ' + str(e.msg)
    else:
        msg = ''.join(traceback.format_exception_only(type(e), e)).strip()
    return {'type': type(e).__name__, 'message': msg, 'line': line_no, 'trace': '\n'.join(out)}
```

**Check how `HARNESS` is written before you paste.** In Unity Atlas it is ``const HARNESS = String.raw`...` ``, so
`'\r\n'` reaches Python as an escape. If ML Atlas writes it as a plain template literal (no `String.raw`), JavaScript
turns `\r\n` into real line breaks inside the Python string, and Python fails to start. In that case write the `lines`
line with `chr()`, which works either way:

```python
    lines = _MLA_SRC.replace(chr(13) + chr(10), chr(10)).replace(chr(13), chr(10)).split(chr(10))
```

If ML Atlas's `_mla_err` differs from the "before" above, keep its structure and apply the same three ideas: split the
lines with `split('\n')` after normalising line endings, choose the line with `_mla_code_line`, and take that line's
code from `lines` rather than from `e.text`.

## Step 3: the problem view (`js/views/problem-view.js`)

Three small edits:

1. In `data()`, add `ranCode: null` to the returned object.
2. In `run(mode)`, on the line that starts `this.running = true; this.mode = mode;`, add `this.ranCode = this.code;` at
   the end.
3. Replace the computed `errorLine()` with:

```js
errorLine() { const r = this.result; if (!r || this.code !== this.ranCode) return null; if (r.error) return r.error.line; const t = r.tests.find(x => !x.passed && x.error && x.error.line); return t ? t.error.line : null; },   // only for the code that ran: an edit could move the line
```

## Step 4: tests

### Under CPython (`tests/problems.test.js` and `tests/run_problems.py`)

These run the same `HARNESS` under CPython in `npm test`. In `tests/problems.test.js`, add this list just before the
line that builds `tmp` (`const tmp = path.join(root, 'tests', '.tmp');`):

```js
// Broken programs: the editor must mark a line that has code, and the error box show that line's code. Python itself
// can report a blank line, a later statement or a line past the end. call: a test that calls the code (runtime errors).
const errorCases = [
  { id: 'if without a body, blank lines after it', code: 'def f(speed):\n    weights = {}\n    if speed < 0:\n\n\n', line: 3, text: 'if speed < 0:' },
  { id: 'if without a body at the end of the code', code: 'def f(speed):\n    weights = {}\n    if speed < 0:', line: 3, text: 'if speed < 0:' },
  { id: 'for without a body, then more code', code: 'def f(items):\n    for x in items:\n\n    return []\n', line: 2, text: 'for x in items:' },
  { id: 'else followed by an indented empty line', code: 'def f(speed):\n    if speed:\n        return 1\n    else:\n        ', line: 4, text: 'else:' },
  { id: 'def without a body', code: 'def f(speed):\n\n\n', line: 1, text: 'def f(speed):' },
  { id: 'Windows line endings', code: 'def f(speed):\r\n    if speed < 0:\r\n\r\n', line: 2, text: 'if speed < 0:' },
  { id: 'tab indentation', code: 'def f(speed):\n\tif speed < 0:\n\n', line: 2, text: 'if speed < 0:' },
  { id: 'try without except at the end', code: 'def f():\n    try:\n        x = 1\n\n', line: 3, text: 'x = 1' },
  { id: 'line continuation at the end', code: 'x = 1 + \\\n\n\n', line: 1, text: 'x = 1 + \\' },
  { id: 'return outside a function', code: 'return 5\n', line: 1, text: 'return 5' },
  { id: 'missing colon', code: 'def f(speed)\n    return speed\n', line: 1, text: 'def f(speed)' },
  { id: 'runtime error after a string holding U+2028', code: 'def f():\n    s = "a b"\n    return 1 / 0\n', call: 'f()', line: 3, text: 'return 1 / 0' },
  { id: 'runtime error after a form feed', code: 'def f():\n\f\n    return 1 / 0\n', call: 'f()', line: 3, text: 'return 1 / 0' },
  { id: 'SyntaxError raised by the code', code: 'def f():\n    raise SyntaxError("made up")\n', call: 'f()', line: 2, text: 'raise SyntaxError("made up")' }
];
```

Add `errors: errorCases` to the payload written to `payload.json`:

```js
fs.writeFileSync(payloadFile, JSON.stringify({ harness: MLA.python.HARNESS, problems, samples, errors: errorCases }));
```

After the loop over `out.samples`, add the checks:

```js
for (const c of errorCases) {
  const e = (out.errors.find(x => x.id === c.id) || {}).error;
  const shown = e ? e.trace.split('\n').slice(-2) : [];
  T.ok('error mark, ' + c.id + ': line ' + c.line, !!e && e.line === c.line, e ? 'line ' + e.line + ' for ' + e.message : 'no error');
  T.ok('error mark, ' + c.id + ': the error box shows that line', shown.length === 2 && new RegExp('^  Line ' + c.line + '[,:]').test(shown[0]) && shown[1].trim() === c.text, e && e.trace);
}
```

In `tests/run_problems.py`, in `main()`, after the loop that fills `report["samples"]` and before
`report["seconds"] = ...`, add:

```python
    # Broken programs: where the error is marked in the editor, and the trace the error box shows.
    report["errors"] = []
    for c in payload.get("errors", []):
        tests = [{"name": "call", "code": c["call"]}] if c.get("call") else []
        res = json.loads(run_tests(c["code"], json.dumps({"prelude": "", "solution": "", "tests": tests})))
        err = res["error"] or next((t["error"] for t in res["tests"] if t["error"]), None)
        report["errors"].append({"id": c["id"], "error": err})
```

Also update its docstring's payload list to `{harness, problems, samples, errors}`. If `run_problems.py` names its
helper differently from `run_tests`, use that name.

### In the browser (`tests/e2e/app.spec.js`)

Add this test inside the `test.describe('in-browser Python ...')` block, after the practice-problem test. Replace
`/problem/blend-weights`, its title `'Blend Weights'` and the function name with one of ML Atlas's problems. The code
must keep an `if` with no body on line 3.

```js
  test('a practice problem marks an error on the line it is about, beside that line of code', async ({ page }) => {
    await boot(page, '/home', { profile: { editorFontSize: 20 } });     // a large font makes any drift between the gutter and the code plain
    await go(page, '/problem/blend-weights', 'Blend Weights');
    const editor = page.getByLabel('Python code editor');
    // the "if" has no body: Python reports the blank line 5, and its message names line 3
    await editor.fill('def blend_weights(thresholds, speed):\n    weights = {}\n    if speed < 0:\n\n\n');
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.getByText('Syntax Error').first()).toBeVisible({ timeout: 150 * 1000 });
    await expect(page.locator('.editor-gutter .err')).toHaveText('3');
    await expect(page.locator('.ro-trace').first()).toContainText(/Line 3:\s+if speed < 0:/);
    // the marked number and the visible "if" of line 3 share one row
    const gap = await page.evaluate(() => {
      const mid = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
      const kw = [...document.querySelectorAll('.editor-hl .tk-kw')].find(s => s.textContent === 'if');
      return Math.abs(mid(document.querySelector('.editor-gutter .err')) - mid(kw));
    });
    expect(gap).toBeLessThan(2);
    // the mark belongs to the code that ran, so an edit removes it
    await editor.press('x');
    await expect(page.locator('.editor-gutter .err')).toHaveCount(0);
  });
```

`boot` and `go` come from `tests/e2e/helpers.js`. If ML Atlas's `boot` cannot set the profile, drop the third argument:
at the default size the old drift on line 3 is still more than 2px, so the test still catches it.

## Step 5: check it

1. `node --check js/engines/python.js`, `node --check js/views/problem-view.js`, and the same for each edited test file.
2. `npm test`: the problems suite gains two checks per error case.
3. `npm run test:e2e`.
4. By hand, in a practice problem:
   - Write an `if` with nothing under it, followed by two blank lines, and run: the `if` line is marked, and the box
     shows "Line N:" with the `if`.
   - Write about 30 lines with an error near the end and scroll down: the red number sits level with its code, and a
     click at the end of a line puts the cursor at the end of the text you see.
   - In Progress & Sync, choose a bigger editor font: the code grows with the line numbers.
   - Type one character after a run: the mark goes away.

To have Claude do it, open a session in the ML Atlas folder, give it this file, and ask it to check each cause exists
there first, adapt the names, run the tests, and commit nothing.
