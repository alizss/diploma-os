#!/usr/bin/env python3
"""
check_consistency.py — Zero-dependency thesis consistency & quality auditor.

Checks all chapter .md files for:
  1. Banned anonymization identifiers (read from _sistem/CASE_PROFILE.md)
  2. Leftover placeholders ([MANJKA VIR, [SOURCE NEEDED, [TBD, TODO:)
  3. Em-dash density per chapter (useful anti-AI-tell check)
  4. Figure & Table numbering inventory (Slika/Tabela/Figure/Table X.Y)

Usage:
    python3 check_consistency.py 04_Poglavja [_sistem/CASE_PROFILE.md]
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

PLACEHOLDER_RE = re.compile(
    r"(\[MANJKA VIR|\[SOURCE NEEDED|\[TBD\b|\[TODO\b|TODO:|FIXME:)", re.IGNORECASE
)
CAPTION_RE = re.compile(
    r"\b(Slika|Tabela|Figure|Table)\s+(\d+\.\d+)\b", re.IGNORECASE
)


def load_banned_identifiers(case_profile: Path | None) -> list[str]:
    if not case_profile or not case_profile.exists():
        return []
    text = case_profile.read_text(encoding="utf-8")
    match = re.search(r"BANNED_IDENTIFIERS:\*{0,2}\s*`?\[([^\]]*)\]`?", text)
    if not match:
        return []
    raw = match.group(1).strip()
    if not raw:
        return []
    return [item.strip().strip("'\"") for item in raw.split(",") if item.strip()]


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python3 check_consistency.py <chapters_dir> [case_profile_md]")
        return 2

    chapters_dir = Path(sys.argv[1])
    case_profile = Path(sys.argv[2]) if len(sys.argv) >= 3 else None

    if not chapters_dir.is_dir():
        print(f"Chapters directory not found: {chapters_dir}")
        return 1

    md_files = sorted(
        p for p in chapters_dir.glob("*.md") if p.name.lower() != "readme.md"
    )
    if not md_files:
        print("No chapter .md files found yet.")
        return 0

    banned = load_banned_identifiers(case_profile)
    issues = 0

    print(f"=== Thesis Consistency Audit ({len(md_files)} files) ===")

    # 1. Banned identifiers
    if banned:
        print(f"\n1. Anonymization Leak Check (banned terms: {banned})")
        leak_found = False
        for md_file in md_files:
            for lineno, line in enumerate(
                md_file.read_text(encoding="utf-8").splitlines(), start=1
            ):
                for term in banned:
                    if re.search(re.escape(term), line, re.IGNORECASE):
                        print(f"  [CRITICAL] Banned term '{term}' in {md_file.name}:{lineno}")
                        leak_found = True
                        issues += 1
        if not leak_found:
            print("  [OK] Zero anonymization leaks.")
    else:
        print("\n1. Anonymization Leak Check: no BANNED_IDENTIFIERS configured.")

    # 2. Placeholders
    print("\n2. Unresolved Placeholders Check")
    ph_found = False
    for md_file in md_files:
        for lineno, line in enumerate(
            md_file.read_text(encoding="utf-8").splitlines(), start=1
        ):
            if PLACEHOLDER_RE.search(line):
                print(f"  [!] Placeholder in {md_file.name}:{lineno} -> {line.strip()[:90]}")
                ph_found = True
                issues += 1
    if not ph_found:
        print("  [OK] Zero unresolved placeholders.")

    # 3. Em-dash density (style / AI-tell check)
    print("\n3. Em-Dash Density Check (AI-tell signal; aim for < 4 per 1,000 words)")
    for md_file in md_files:
        text = md_file.read_text(encoding="utf-8")
        words = max(1, len(text.split()))
        em_dashes = text.count("—")
        per_1k = (em_dashes / words) * 1000
        flag = "  [HIGH]" if per_1k > 6.0 and em_dashes >= 5 else ""
        print(f"  - {md_file.name:28s}: {em_dashes:3d} em-dashes ({per_1k:4.1f} / 1k words){flag}")

    # 4. Figures & Tables inventory
    print("\n4. Figures & Tables Referenced")
    refs: dict[str, set[str]] = {}
    for md_file in md_files:
        text = md_file.read_text(encoding="utf-8")
        for kind, num in CAPTION_RE.findall(text):
            key = f"{kind.capitalize()} {num}"
            refs.setdefault(key, set()).add(md_file.name)
    if refs:
        for key in sorted(refs):
            print(f"  - {key:14s} -> {', '.join(sorted(refs[key]))}")
    else:
        print("  (No Figure/Table references found yet.)")

    print(f"\nAudit complete. Critical/placeholder issues found: {issues}")
    return 1 if issues else 0


if __name__ == "__main__":
    raise SystemExit(main())
