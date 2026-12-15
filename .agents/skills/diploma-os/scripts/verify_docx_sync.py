#!/usr/bin/env python3
"""
verify_docx_sync.py — Zero-dependency .docx text extractor & revision pressure-tester.

Uses only Python's standard library (zipfile + xml.etree.ElementTree) so students
do NOT need to install python-docx or any third-party packages.

Usage:
  1. Extract clean plain text from an existing .docx (for Phase 6 draft audit):
     python3 verify_docx_sync.py --extract 06_Oddaja_in_zagovor/Naloga_v1.docx

  2. Pressure-test whether REVISION_PLAN.md patches actually landed in .docx:
     python3 verify_docx_sync.py 06_Oddaja_in_zagovor/Naloga_v2.docx _sistem/REVISION_PLAN.md
"""

from __future__ import annotations

import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

WORD_NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


def extract_docx_text(docx_path: Path) -> str:
    with zipfile.ZipFile(docx_path, "r") as zf:
        xml_bytes = zf.read("word/document.xml")
    root = ET.fromstring(xml_bytes)
    paragraphs: list[str] = []
    for para in root.findall(".//w:p", WORD_NS):
        texts = [node.text for node in para.findall(".//w:t", WORD_NS) if node.text]
        if texts:
            paragraphs.append("".join(texts))
    return "\n".join(paragraphs)


def normalize_ws(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip().lower()


def parse_revision_targets(plan_path: Path) -> list[tuple[str, str]]:
    """
    Extracts (heading, replacement_snippet) pairs from REVISION_PLAN.md blocks.
    Looks for sections starting with '### ' and a replacement block after
    'ZAMENJAJ Z', 'REPLACE WITH', 'PRILEPI', or 'INSERT AFTER'.
    """
    lines = plan_path.read_text(encoding="utf-8").splitlines()
    blocks: list[tuple[str, str]] = []
    current_heading = ""
    capturing = False
    buf: list[str] = []

    def flush() -> None:
        nonlocal buf
        snippet = "\n".join(line.lstrip("> ").strip() for line in buf).strip()
        if current_heading and snippet and not snippet.startswith("[Exact"):
            blocks.append((current_heading, snippet))
        buf = []

    for line in lines:
        if line.startswith("### "):
            if capturing:
                flush()
                capturing = False
            current_heading = line[4:].strip()
            continue

        if re.search(
            r"(ZAMENJAJ Z|REPLACE WITH|PRILEPI|INSERT AFTER)", line, re.IGNORECASE
        ):
            if capturing:
                flush()
            capturing = True
            buf = []
            continue

        if capturing:
            if line.startswith("**STATUS") or line.startswith("---"):
                flush()
                capturing = False
            else:
                buf.append(line)

    if capturing:
        flush()

    return blocks


def main() -> int:
    if len(sys.argv) < 3:
        print(
            "Usage:\n"
            "  python3 verify_docx_sync.py --extract <file.docx>\n"
            "  python3 verify_docx_sync.py <file.docx> <REVISION_PLAN.md>"
        )
        return 2

    if sys.argv[1] == "--extract":
        docx_path = Path(sys.argv[2])
        if not docx_path.exists():
            print(f"File not found: {docx_path}")
            return 1
        print(extract_docx_text(docx_path))
        return 0

    docx_path = Path(sys.argv[1])
    plan_path = Path(sys.argv[2])

    if not docx_path.exists():
        print(f"DOCX not found: {docx_path}")
        return 1
    if not plan_path.exists():
        print(f"Revision plan not found: {plan_path}")
        return 1

    docx_norm = normalize_ws(extract_docx_text(docx_path))
    blocks = parse_revision_targets(plan_path)

    if not blocks:
        print("No active replacement blocks found in revision plan.")
        return 0

    print(f"=== DOCX Sync Pressure-Test ({len(blocks)} blocks) ===")
    missing = 0
    for heading, snippet in blocks:
        # Check first 80 normalized chars as anchor so minor punctuation tweaks don't false-fail
        anchor = normalize_ws(snippet)[:80]
        if anchor and anchor in docx_norm:
            print(f"  [OK]      {heading}")
        else:
            print(f"  [MISSING] {heading}")
            print(f"            Expected anchor: {anchor}...")
            missing += 1

    print(f"\nResult: {len(blocks) - missing}/{len(blocks)} patches verified in {docx_path.name}.")
    return 1 if missing else 0


if __name__ == "__main__":
    raise SystemExit(main())
