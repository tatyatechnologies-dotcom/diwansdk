"""Write the Diwan API's OpenAPI document to a file, without starting a server.

  .venv/bin/python sdk/openapi/export_openapi.py                 writes sdk/openapi/openapi.json
  .venv/bin/python sdk/openapi/export_openapi.py -o other.json

It imports the app and calls app.openapi(), so it works even when the server has docs switched off
(production, DIWAN_DOCS unset). It does not touch any database: if DIWAN_DB is not set, it points it at a
throwaway temporary file before importing.
"""
import argparse
import json
import os
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("-o", "--output", default=str(HERE / "openapi.json"))
    args = ap.parse_args(argv)
    os.environ.setdefault("DIWAN_DB", os.path.join(tempfile.mkdtemp(prefix="diwan-openapi-"), "diwan.db"))
    sys.path.insert(0, str(REPO))
    from diwan.main import app  # noqa: E402

    spec = app.openapi()
    out = Path(args.output)
    out.write_text(json.dumps(spec, indent=2, ensure_ascii=False, sort_keys=False) + "\n", encoding="utf-8")
    print(f"Wrote {out} ({len(spec.get('paths', {}))} paths, OpenAPI {spec.get('openapi')})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
