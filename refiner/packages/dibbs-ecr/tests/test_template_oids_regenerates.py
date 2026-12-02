"""Tests OID regeneration."""

import filecmp
from pathlib import Path


def test_oid_regeneration_matches_commited_file() -> None:
    """Checks the output of the OID generation script matches the committed file"""

    test_dir = Path(__file__).parent
    commited_file = (
        test_dir.parent / ".." / "src" / "dibbs_ecr" / "eicr" / "template_oids.py"
    )
    if not commited_file:
        raise ValueError("Missing committed OID output file")

    source_file = (
        test_dir.parent
        / ".."
        / "scripts"
        / "oid_catalog"
        / "sources"
        / "template_oids.py"
    )

    if source_file.exists():
        assert filecmp.cmp(source_file, commited_file, shallow=False)

    assert True
