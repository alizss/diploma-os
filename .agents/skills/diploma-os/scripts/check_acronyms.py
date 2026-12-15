#!/usr/bin/env python3
"""
check_acronyms.py — Zero-dependency acronym auditor for Diploma OS.

Scans all chapter .md files in reading order and compares discovered acronyms
against the Acronyms Tracker table in _sistem/PROGRESS.md.

Usage:
    python3 check_acronyms.py 04_Poglavja _sistem/PROGRESS.md
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

# Common non-acronym tokens to ignore (Roman numerals, currencies, degrees, etc.)
IGNORE_TOKENS = {
    "II", "III", "IV", "VI", "VII", "VIII", "IX", "XI", "XII",
    "EUR", "USD", "GBP", "CHF", "PDF", "URL", "DOI", "HTTP", "HTTPS",
    "SLO", "ENG", "ANG", "VS", "UNI", "MAG", "DR", "DOC", "PROF",
    "TBD", "TODO", "OK", "ID", "APA", "MD", "PNG", "SVG", "CSV", "DOCX",
    "AI",  # remove if you want AI tracked explicitly too
}

ACRONYM_RE = re.compile(r"\b([A-ZČŠŽ]{2,6})\b")


def extract_tracked_acronyms(progress_path: Path) -> set[str]:
    if not progress_path.exists():
        return set()
    tracked: set[str] = set()
    in_section = False
    for line in progress_path.read_text(encoding="utf-8").splitlines():
        if re.search(r"acronym|kratic", line, re.IGNORECASE) and line.startswith("#"):
            in_section = True
            continue
        if in_section and line.startswith("#"):
            in_section = False
        if in_section and line.strip().startswith("|"):
            cols = [c.strip() for c in line.strip().strip("|").split("|")]
            if cols and re.fullmatch(r"[A-ZČŠŽ0-9-]{2,8}", cols[0]):
                tracked.add(cols[0])
    return tracked


def main() -> int:
    if len(sys.argv) < 3:
        print("Usage: python3 check_acronyms.py <chapters_dir> <progress_md>")
        return 2

    chapters_dir = Path(sys.argv[1])
    progress_path = Path(sys.argv[2])

    if not chapters_dir.is_dir():
        print(f"Chapters directory not found: {chapters_dir}")
        return 1

    md_files = sorted(
        p for p in chapters_dir.glob("*.md") if p.name.lower() != "readme.md"
    )
    if not md_files:
        print("No chapter .md files found yet.")
        return 0

    first_seen: dict[str, tuple[str, int]] = {}
    counts: dict[str, int] = {}

    for md_file in md_files:
        for lineno, line in enumerate(
            md_file.read_text(encoding="utf-8").splitlines(), start=1
        ):
            # Skip markdown headings and code fences
            if line.strip().startswith("#") or line.strip().startswith("```"):
                continue
            for match in ACRONYM_RE.finditer(line):
                token = match.group(1)
                if token in IGNORE_TOKENS:
                    continue
                counts[token] = counts.get(token, 0) + 1
                if token not in first_seen:
                    first_seen[token] = (md_file.name, lineno)

    tracked = extract_tracked_acronyms(progress_path)
    untracked = sorted(k for k in first_seen if k not in tracked)
    unused_tracked = sorted(k for k in tracked if k not in first_seen)

    print(f"=== Acronym Audit ({len(md_files)} chapter files) ===")
    print(f"Found {len(first_seen)} unique acronyms | Tracked in PROGRESS.md: {len(tracked)}")

    if untracked:
        print("\n[!] Untracked acronyms (verify first-use definition & add to PROGRESS.md):")
        for tok in untracked:
            fname, lineno = first_seen[tok]
            print(f"  - {tok:8s} (count: {counts[tok]:3d}) -> first seen in {fname}:{lineno}")
    else:
        print("\n[OK] All discovered acronyms are tracked in PROGRESS.md.")

    if unused_tracked:
        print("\n[i] Tracked in PROGRESS.md but not seen in chapters:")
        for tok in unused_tracked:
            print(f"  - {tok}")

    return 1 if untracked else 0


if __name__ == "__main__":
    raise SystemExit(main())
