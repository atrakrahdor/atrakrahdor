#!/usr/bin/env python3
"""Activate the preselected Atrak custom domain after DNS and HTTPS are ready.

Usage:
  python tools/set-seo-domain.py --activate atrak-rahedor.ir

Do not run before domain registration is approved, DNS is configured, and
https://atrak-rahedor.ir/ loads successfully with a valid certificate.
"""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
OLD = "https://atrakrahdor.github.io/atrakrahdor"
APPROVED_TARGET = "atrak-rahedor.ir"


def main() -> None:
    if len(sys.argv) != 3 or sys.argv[1] != "--activate":
        raise SystemExit(
            "Usage: python tools/set-seo-domain.py --activate atrak-rahedor.ir"
        )

    host = sys.argv[2].strip().lower().rstrip("/")
    host = re.sub(r"^https?://", "", host)
    if host != APPROVED_TARGET:
        raise SystemExit(f"This release is prepared for {APPROVED_TARGET} only.")
    if "/" in host or " " in host:
        raise SystemExit("Enter the hostname only; no path or spaces.")

    changed_files = []
    allowed = {".html", ".xml", ".txt", ".md"}
    for path in ROOT.rglob("*"):
        if not path.is_file() or ".git" in path.parts or path.name == Path(__file__).name:
            continue
        if path.suffix.lower() not in allowed:
            continue
        try:
            content = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        if OLD in content:
            path.write_text(content.replace(OLD, "https://" + host), encoding="utf-8")
            changed_files.append(path.relative_to(ROOT).as_posix())

    (ROOT / "CNAME").write_text(host + "\n", encoding="utf-8")
    print(f"Updated canonical/social/schema/sitemap URLs in {len(changed_files)} files.")
    print("Created CNAME.")
    print("Now publish the updated files and confirm Search Console ownership + sitemap.")


if __name__ == "__main__":
    main()
