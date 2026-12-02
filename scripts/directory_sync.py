"""Bring staff into Diwan from your directory export. Runs on the Diwan server; nothing leaves it.

  python3 scripts/directory_sync.py people.csv                 create and update people
  python3 scripts/directory_sync.py people.csv --deactivate    also switch off directory accounts missing from the file

CSV columns (first row is the header): external_id, email, name, name_ar, dept, role, groups
  role is staff, manager or admin (default staff). groups are separated by ";".
  external_id is the person's fixed ID in your directory (for example objectGUID or employee number); it lets
  Diwan follow someone whose email changes.

To produce the file from Active Directory or another LDAP server, export those attributes with your own tools
(for example ldapsearch or Get-ADUser) on a schedule, then run this script from cron after each export.
Accounts made by hand in Diwan are never switched off by --deactivate.
"""
import csv
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from diwan import db, features  # noqa: E402


def main(argv):
    if len(argv) < 2 or argv[1].startswith("-"):
        print(__doc__)
        return 2
    with open(argv[1], newline="", encoding="utf-8-sig") as f:
        people = []
        for row in csv.DictReader(f):
            p = {k.strip().lower(): (v or "").strip() for k, v in row.items() if k}
            if "groups" in p:
                p["groups"] = [g.strip() for g in p["groups"].split(";") if g.strip()]
            people.append({k: v for k, v in p.items() if v or k == "groups"})
    db.init()
    try:
        with db.tx() as c:
            report = features.import_users(c, people, "--deactivate" in argv, "directory-sync")
    except Exception as ex:  # nothing is half-applied: the whole file is one transaction
        print("Import stopped, nothing was changed:", getattr(ex, "detail", ex))
        return 1
    print(json.dumps(report))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
