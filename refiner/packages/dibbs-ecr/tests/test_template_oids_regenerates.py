"""Tests OID regeneration."""

import ast
from pathlib import Path

import pytest


def _extract_constants(filepath: Path) -> dict[str, str]:
    const_tree = ast.parse(filepath.read_text(encoding="utf-8"))
    constants: dict[str, str] = {}

    for node in const_tree.body:
        if isinstance(node, ast.Assign):
            for target in node.targets:
                # check constant casing to determine if the value is a constant
                if isinstance(target, ast.Name) and target.id.isupper():
                    constants[target.id] = ast.literal_eval(node.value)
        elif (
            isinstance(node, ast.AnnAssign)
            and isinstance(node.target, ast.Name)
            and node.target.id.isupper()
            and node.value is not None
        ):
            constants[node.target.id] = ast.literal_eval(node.value)
    return constants


def test_oid_regeneration_matches_commited_file() -> None:
    """Checks the output of the OID generation script matches the committed file"""

    package_root = Path(__file__).parent.parent
    commited_file_path = (
        package_root / "src" / "dibbs_ecr" / "eicr" / "template_oids.py"
    )
    if not commited_file_path:
        raise ValueError("Missing committed OID output file to baseline against")

    generated_oids_path = (
        package_root / "scripts" / "oid_catalog" / "sources" / "template_oids.py"
    )

    if not generated_oids_path.exists():
        pytest.skip(f"{generated_oids_path} does not exist")

    committed_oids = _extract_constants(commited_file_path)
    generated_oids = _extract_constants(generated_oids_path)

    for name, committed_oid in committed_oids.items():
        assert name in generated_oids, f"{name} missing in {commited_file_path}"
        assert generated_oids[name] == committed_oid, (
            f"{name} mismatch: {committed_oid!r} != {generated_oids[name]!r}"
        )
