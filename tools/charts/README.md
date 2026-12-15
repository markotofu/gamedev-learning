# Chart data scripts

Every number in a lesson chart comes from a real computation (a simulation, a fitted model or a formula), never from
invented values. Keep the script that computed a chart here, so the numbers can be checked and regenerated.

```bash
python tools/charts/game_loop.py      # prints the spec of the chart in the lesson game-loop
```

| Script | Lesson | Chart |
| --- | --- | --- |
| `game_loop.py` | `game-loop` | Distance covered in one second at three frame rates |
| `float_precision.py` | `cs-variables` | Gap between neighbouring numbers |
| `collision_pairs.py` | `collisions` | Exact tests: every pair against sort and sweep |
| `collection_lookup.py` | `cs-collections` | Items compared per lookup |
| `coroutine_wait.py` | `coroutines` | How long WaitForSeconds(0.25f) really waits |
| `lerp_smoothing.py` | `interpolation-easing` | Distance left over the first second |
| `drop_streaks.py` | `randomness` | How long players wait for a 1-in-5 drop |
| `euler_vs_slerp.py` | `rotations-quaternions` | Turning in ten equal steps |
| `texture_memory.py` | `assets-import` | One texture, five import settings |
| `damping.py` | `rigidbody` | Speed under four damping values |
| `spring_damper.py` | `joints` | A spring with three dampers |
| `audio_rolloff.py` | `audio` | Three rolloff settings |
| `run_accel.py` | `character-controller` | Speed against time |
| `xp_curves.py` | `balance-curves` | XP for each level |
| `astar_expanded.py` | `pathfinding-astar` | Cells expanded as the map grows |
| `light_falloff.py` | `lights-shadows` | What the Range keeps |
| `particle_count.py` | `particles` | Particles alive over time |
| `frame_times.py` | `profiling-performance` | Second by second |
| `knockback.py` | `knockback-iframes` | Pushed back over one second |
| `playtest_funnel.py` | `playtesting-telemetry` | The funnel |
| `shared_camera.py` | `local-multiplayer` | How far apart before the split |
| `touch_sizes.py` | `touch-mobile` | One button on five screens |
| `level_pacing.py` | `level-design` | Two versions of one level |
| `economy.py` | `progression` | Coins in the bag over thirty runs |
| `net_revenue.py` | `publishing` | Where the money from 2,000 copies goes |
| `foot_slide.py` | `character-animation-3d` | How far the feet slide |
| `net_bandwidth.py` | `online-multiplayer` | Data the server sends each second |
| `lod_triangles.py` | `lod-culling` | Triangles against the far plane |
| `pair_checks.py` | `cpu-costs` | Checks against the size of the crowd |
| `amdahl.py` | `jobs-burst` | Speed-up against the number of cores |
| `area_memory.py` | `memory-loading` | Memory in each area, kept or released |

A script can print the chart spec as JSON for you to paste into the lesson, or write a lesson patch with an
`### INSERT … @@ chart` block for `node tools/lesson-patch.js` (see docs/CONTENT_GUIDE.md).
