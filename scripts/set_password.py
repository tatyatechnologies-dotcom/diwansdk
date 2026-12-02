"""Set a staff member's Diwan password (production sign-in).

  python3 scripts/set_password.py EMAIL          prompts for the new password twice
  python3 scripts/set_password.py EMAIL --reset-2fa
                                                 turns two-step sign-in off for someone who lost their phone

Passwords are stored as scrypt hashes; Diwan never stores or logs the password itself.
Changing a password signs the person out of every device.
"""
import getpass
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from diwan import db  # noqa: E402

MIN_LENGTH = 12


def main(argv):
    if len(argv) < 2 or argv[1].startswith("-"):
        print(__doc__)
        return 2
    email = argv[1].strip().lower()
    db.init()
    with db.ro() as c:
        u = c.execute("SELECT id, email FROM users WHERE lower(email) = ?", (email,)).fetchone()
    if not u:
        print(f"No user with email {email}")
        return 1
    if "--reset-2fa" in argv:
        with db.tx() as c:
            c.execute("UPDATE users SET totp_on = 0, totp_secret = NULL WHERE id = ?", (u["id"],))
            c.execute("DELETE FROM sessions WHERE user_id = ?", (u["id"],))
            db.audit(c, "admin-cli", "2fa_reset", f"user:{u['id']}")
        print(f"Two-step sign-in is off for {u['email']}. They are signed out everywhere.")
        return 0
    pw = getpass.getpass("New password: ")
    if len(pw) < MIN_LENGTH:
        print(f"Use at least {MIN_LENGTH} characters.")
        return 1
    if getpass.getpass("Again: ") != pw:
        print("The two passwords do not match.")
        return 1
    with db.tx() as c:
        c.execute("UPDATE users SET password_hash = ? WHERE id = ?", (db.hash_password(pw), u["id"]))
        c.execute("DELETE FROM sessions WHERE user_id = ?", (u["id"],))
        db.audit(c, "admin-cli", "set_password", f"user:{u['id']}")
    print(f"Password set for {u['email']}. They are signed out everywhere.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
