"""Generate the test fixture using the original pilot's equations and solver."""
import contextlib
import io
import json
from pathlib import Path

import numpy as np
import scipy
from scipy.integrate import solve_ivp

with contextlib.redirect_stdout(io.StringIO()):
    from model_pilot import B, fun


def run(kind):
    initial = B.copy()
    if kind == "reduction":
        initial[6] *= 0.5
    if kind == "increase":
        initial[3] *= 1.5
    solution = solve_ivp(
        lambda t, y: fun(t, y, kind), (0, 36), initial,
        t_eval=np.arange(37), rtol=1e-9, atol=1e-10, max_step=0.05,
    )
    if not solution.success or solution.y.shape != (9, 37):
        raise RuntimeError(solution.message)
    return solution.y[:, -1]


reference = run(None)
kinds = ("disease", "drought", "predation", "reduction", "increase")
ids = ("P", "E", "C", "R", "Z", "L", "X", "D", "T")
ratios = {kind: dict(zip(ids, map(float, run(kind) / reference))) for kind in kinds}
fixture = Path(__file__).resolve().parents[1] / "tests" / "pilot-reference.json"
fixture.write_text(
    json.dumps({"numpy": np.__version__, "scipy": scipy.__version__, "ratios": ratios}, indent=2) + "\n",
    encoding="utf-8",
)
