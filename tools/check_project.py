#!/usr/bin/env python3
"""Offline project checks. Reserved entries and explicit scaffolds are informational."""

import argparse
import hashlib
import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
SKILLS = Path(".agents/skills")
PACKAGE = SKILLS / "laohu/references/release.json"
IGNORED = {".git", "tmp", ".tmp", "output", ".cache", "works", "knowledge",
           "node_modules", "__pycache__", ".venv"}
STYLE_INDEX = Path(".agents/skills/laohu-motion/templates/styles/index.json")
STYLE_INDEX_SHA256 = "644e99aca4d5254cef5e58e671bfc87428fc53c5fc0b6a4b09f5c54a9066f20e"
STYLE_SOURCE_REPOSITORY = "https://github.com/wqb578/code-animation-341-styles"
STYLE_SOURCE_COMMIT = "01576924a2b316d1f11ae33f75d3c005e8781451"
STYLE_SOURCE_INDEX_SHA256 = "5649497294ff60d0ae1a33780ab59ea7e3bad1f5f777b566ecc23c37aaccdd27"


def load_module(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def release_api(root):
    return load_module(root / SKILLS / "laohu/scripts/check-update.py", "laohu_release")


def project_files(root):
    skill_root = root / SKILLS
    vendor_library = skill_root / "laohu-motion/assets/motion-library/openmotion"

    def is_private_library(path):
        if path == vendor_library:
            return True
        owner = path.parent
        if path.name != "benchmark" or not (owner / "SKILL.md").is_file():
            return False
        return (owner.parent == skill_root or
                (owner.parent.name == "skills" and owner.parent.parent.parent == skill_root))

    def walk(directory):
        for path in sorted(directory.iterdir()):
            if path.name in IGNORED:
                continue
            if path.is_symlink():
                yield path
            elif path.is_dir():
                if not is_private_library(path):
                    yield from walk(path)
            else:
                yield path
    yield from walk(root)


def markdown_targets(text):
    # Code examples are not declarations of files that must exist.
    prose = re.sub(r"^\s*(`{3,}|~{3,}).*?^\s*\1\s*$", "", text, flags=re.M | re.S)
    prose = re.sub(r"(`+).*?\1", "", prose)
    return re.findall(r"!?\[[^\]\n]*\]\((<[^>]+>|[^\s)]+)(?:\s+[^)]*)?\)", prose)


def pinned_raw_style_entries(root):
    """Return byte-pinned preserved style source files eligible for source-link reporting."""
    index_path = root / STYLE_INDEX
    try:
        raw = index_path.read_bytes()
        if hashlib.sha256(raw).hexdigest() != STYLE_INDEX_SHA256:
            return {}
        data = json.loads(raw)
    except (OSError, ValueError, TypeError):
        return {}
    source = data.get("source", {}) if isinstance(data, dict) else {}
    if (data.get("format") != "laohu.motion.style-library/1"
            or source.get("repository") != STYLE_SOURCE_REPOSITORY
            or source.get("commit") != STYLE_SOURCE_COMMIT
            or source.get("sourceIndexSha256") != STYLE_SOURCE_INDEX_SHA256
            or not isinstance(data.get("entries"), list)):
        return {}
    verified = {}
    for item in data["entries"]:
        if not isinstance(item, dict):
            continue
        style_id = item.get("id")
        content_path = item.get("contentPath")
        if (not isinstance(style_id, str) or not re.fullmatch(r"[A-Z0-9]+", style_id)
                or content_path != f"entries/{style_id}.md"):
            continue
        source_hash = item.get("sourceSha256")
        local_hash = item.get("localSha256")
        if (not isinstance(source_hash, str) or source_hash != local_hash
                or not re.fullmatch(r"[0-9a-f]{64}", source_hash)):
            continue
        content = root / STYLE_INDEX.parent / content_path
        try:
            if content.is_symlink() or hashlib.sha256(content.read_bytes()).hexdigest() != local_hash:
                continue
            resolved = content.resolve()
            if root not in resolved.parents:
                continue
        except OSError:
            continue
        verified[resolved] = {"id": style_id, "sha256": local_hash}
    return verified


def check_interface(path, name, read_scalar):
    """Check the project's three UI fields; leave other host settings alone."""
    lines = path.read_text(encoding="utf-8").splitlines()
    starts = [i for i, line in enumerate(lines) if re.fullmatch(r"interface:\s*(?:#.*)?", line)]
    if len(starts) != 1:
        raise ValueError("openai.yaml requires one interface mapping")
    fields = {}
    required = {"display_name", "short_description", "default_prompt"}
    for line in lines[starts[0] + 1:]:
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if not line[0].isspace():
            break
        match = re.fullmatch(r"  ([a-z_]+):\s*(.*)", line)
        if not match or match[1] not in required:
            continue
        key, raw = match.groups()
        if key in fields:
            raise ValueError(f"duplicate interface field: {key}")
        if not raw.startswith(('"', "'")):
            raise ValueError(f"interface.{key} must be a quoted single-line string")
        fields[key] = read_scalar(raw, [])
    if any(not isinstance(fields.get(key), str) or not fields[key].strip() for key in required):
        raise ValueError("openai.yaml requires display_name, short_description and default_prompt")
    display_name = fields["display_name"]
    prefix = f"{name} | "
    if (not display_name.startswith(prefix) or display_name.count(name) != 1
            or not re.search(r"[\u4e00-\u9fff]", display_name[len(prefix):])):
        raise ValueError(f'interface.display_name must be "{name} | 中文名称" with the exact Skill name once')
    if not 25 <= len(fields["short_description"]) <= 64:
        raise ValueError("interface.short_description must contain 25-64 characters")
    if not re.search(r"\$" + re.escape(name) + r"(?![a-z0-9-])", fields["default_prompt"]):
        raise ValueError("interface.default_prompt must mention $" + name)


def duplicate_eval_cases(data):
    """Return pairs of duplicate case ids keyed by their complete task input."""
    cases = data.get("cases", []) if isinstance(data, dict) else []
    seen, duplicates = {}, []
    for index, case in enumerate(cases):
        if not isinstance(case, dict):
            continue
        identity = json.dumps(
            [case.get("prompt"), case.get("context"), case.get("conversation_context"),
             case.get("input_files", []), case.get("fixture_setup")],
            ensure_ascii=False, sort_keys=True, separators=(",", ":"))
        case_id = case.get("id", f"index {index}")
        if identity in seen:
            duplicates.append((seen[identity], case_id))
        else:
            seen[identity] = case_id
    return duplicates


def evaluation_material_errors(data):
    """Check declared executable fixture inputs, not semantic adequacy or results."""
    errors = []
    for case in data.get("cases", []) if isinstance(data, dict) else []:
        if not isinstance(case, dict) or case.get("execution_mode") != "write":
            continue
        name = case.get("id", "unnamed")
        setup = case.get("fixture_setup", {})
        files = setup.get("files", {}) if isinstance(setup, dict) else {}
        if not isinstance(files, dict) or not files:
            errors.append(f"{name}: write case requires nonempty fixture_setup.files")
            continue
        for path, content in files.items():
            if (not isinstance(path, str) or not path or Path(path).is_absolute()
                    or ".." in Path(path).parts or "\\" in path
                    or not isinstance(content, str)):
                errors.append(f"{name}: invalid fixture path/content: {path}")
        inputs = case.get("input_files")
        if not isinstance(inputs, list) or not inputs:
            errors.append(f"{name}: write case requires input_files")
        else:
            for path in inputs:
                if not isinstance(path, str) or path not in files:
                    errors.append(f"{name}: fixture input not supplied: {path}")
    return errors


def child_file_errors(directory):
    """Check deployable files, leaving the owner's private research library local."""
    allowed = directory / "SKILL.md"
    errors = []
    def deployable_files():
        for entry in directory.iterdir():
            if entry.name == "benchmark" and not entry.is_symlink() and entry.is_dir():
                continue
            yield entry
            if entry.is_dir() and not entry.is_symlink():
                yield from entry.rglob("*")

    for path in deployable_files():
        if path.is_symlink():
            errors.append(f"third-level Skill contains a symlink: {path.relative_to(directory)}")
        elif path.is_dir():
            errors.append(f"third-level Skill contains a nested directory: {path.relative_to(directory)}")
        elif path != allowed:
            errors.append(f"third-level Skill contains an extra file: {path.relative_to(directory)}")
    if not allowed.is_file():
        errors.append("third-level Skill is missing SKILL.md")
    return errors


def check_project(root):
    root = root.resolve()
    errors, notes = [], []
    source_link_warnings = []
    pinned_style_files = pinned_raw_style_entries(root)
    active, reserved, scaffolds = [], [], []
    valid_child_skill_files = set()
    scaffold_parent_dirs = set()
    scaffold_names = set()
    nested_names = set()
    display_order_names = []
    required = ("AGENTS.md", "docs/runtime.md", "LICENSE", ".gitignore", "VERSION", "UPDATE.json", "CHANGELOG.md",
                "README.md", "README.en.md", "README.ja.md", "README.ko.md", "README.zh-TW.md",
                "docs/skill-display-order.json",
                str(PACKAGE), str(SKILLS / "laohu/SKILL.md"), str(SKILLS / "laohu-update/SKILL.md"))
    for relative in required:
        if not (root / relative).is_file():
            errors.append(f"missing required file: {relative}")
    try:
        discovery = load_module(root / SKILLS / "laohu/scripts/list-skills.py", "laohu_discovery")
        display_order = discovery.read_display_order(root / "docs/skill-display-order.json")
        display_order_names = discovery.display_order_names(display_order)
        for directory in sorted((root / SKILLS).iterdir()):
            if directory.name.startswith("."):
                continue
            if directory.is_symlink():
                errors.append(f"source Skill must not be a symlink: {directory.name}")
                continue
            if not directory.is_dir():
                continue
            if (directory / ".local-only").is_file():
                continue
            path = directory / "SKILL.md"
            if not path.is_file():
                remaining = [p for p in directory.iterdir() if p.name not in {".gitkeep", ".DS_Store"}]
                if not remaining and discovery.NAME.fullmatch(directory.name):
                    reserved.append(directory.name)
                else:
                    errors.append(f"nonempty or incorrectly named Skill directory without SKILL.md: {directory.name}")
                continue
            try:
                if discovery.is_skill_scaffold(path):
                    if directory.name == "laohu":
                        raise ValueError("main entry cannot be a scaffold")
                    if not discovery.NAME.fullmatch(directory.name):
                        raise ValueError("scaffold directory name is invalid")
                    scaffolds.append(path.relative_to(root).as_posix())
                    scaffold_parent_dirs.add(directory)
                    scaffold_names.add(directory.name)
                    continue
                if discovery.has_scaffold_marker(path):
                    raise ValueError("invalid Skill scaffold")
                data = discovery.read_metadata(path)
                if data["name"] != directory.name:
                    raise ValueError("directory/name mismatch")
                if '{SKILL_DIR}/../../../docs/runtime.md' not in path.read_text(encoding='utf-8'):
                    raise ValueError('missing shared runtime entry dependency')
                active.append(directory.name)
                check_interface(directory / "agents/openai.yaml", data["name"], discovery.read_scalar)
            except (OSError, ValueError) as error:
                errors.append(f"{path.relative_to(root)}: {error}")
        # A third-level Skill is deployed by its parent and is never a public
        # sibling entry. Its physical location, parent identity, and boundary
        # are validated here instead of inferring hierarchy from name segments.
        for parent in sorted((root / SKILLS).iterdir()):
            if not parent.is_dir() or parent.is_symlink() or parent.name.startswith("."):
                continue
            if (parent / ".local-only").is_file():
                continue
            parent_skill = parent / "SKILL.md"
            if not parent_skill.is_file():
                continue
            parent_is_scaffold = parent in scaffold_parent_dirs
            parent_is_formal = parent.name in active and parent.name != "laohu"
            deploy_dir = parent / "skills"
            if not deploy_dir.exists():
                continue
            if not deploy_dir.is_dir() or deploy_dir.is_symlink():
                errors.append(f"third-level deployment path must be a directory: {deploy_dir.relative_to(root)}")
                continue
            for child in sorted(deploy_dir.iterdir()):
                if child.is_symlink() or not child.is_dir():
                    errors.append(f"invalid third-level deployment entry: {child.relative_to(root)}")
                    continue
                if not discovery.NAME.fullmatch(child.name):
                    errors.append(f"invalid third-level Skill directory name: {child.relative_to(root)}")
                child_skill = child / "SKILL.md"
                valid_child_skill_files.add(child_skill.resolve())
                for message in child_file_errors(child):
                    errors.append(f"{child.relative_to(root)}: {message}")
                if not child_skill.is_file():
                    continue
                try:
                    if discovery.is_skill_scaffold(child_skill):
                        scaffolds.append(child_skill.relative_to(root).as_posix())
                        if not parent_is_scaffold and not parent_is_formal:
                            errors.append(f"third-level scaffold has no valid parent entry: {child_skill.relative_to(root)}")
                        continue
                    if discovery.has_scaffold_marker(child_skill):
                        raise ValueError("invalid Skill scaffold")
                    if parent_is_scaffold:
                        raise ValueError("formal third-level Skill cannot be deployed by a scaffold parent")
                    if not parent_is_formal:
                        raise ValueError("third-level Skill parent is not a valid public entry")
                    data = discovery.read_metadata(child_skill)
                    if data["name"] != child.name:
                        raise ValueError("third-level directory name and frontmatter name differ")
                    expected_prefix = parent.name + "-"
                    expected_segments = len(parent.name.split("-")) + 1
                    actual_segments = len(data["name"].split("-"))
                    if (not data["name"].startswith(expected_prefix)
                            or actual_segments != expected_segments):
                        raise ValueError("third-level Skill name must extend its parent name by exactly one segment")
                    if data["name"] in active or any(data["name"] == name for name in nested_names):
                        raise ValueError("duplicate Skill name across public and deployed entries")
                    nested_names.add(data["name"])
                except (OSError, ValueError) as error:
                    errors.append(f"{child_skill.relative_to(root)}: {error}")
        catalog_items = discovery.discover(root / SKILLS)["skills"]
        found = {item["name"] for item in catalog_items}
        if found != set(active) - {"laohu"}:
            errors.append("discovery output differs from valid project entries")
        unregistered = set(display_order_names) - set(active)
        if unregistered:
            errors.append("display order references non-formal entries: "
                          + ", ".join("/" + name for name in sorted(unregistered)))
        discovered_by_name = {item["name"]: item for item in catalog_items}
        for name, expected_parent in discovery.display_order_parents(display_order).items():
            if name == "laohu" or name not in discovered_by_name:
                continue
            actual_parent = discovered_by_name[name]["parent"]
            if actual_parent != expected_parent:
                expected_label = "/" + expected_parent if expected_parent else "top level"
                errors.append(f"display order parent differs from discovery: /{name} -> {expected_label}")
    except (OSError, ValueError, ImportError, SyntaxError) as error:
        errors.append(f"discovery check failed: {error}")
    try:
        api = release_api(root)
        version = (root / "VERSION").read_text(encoding="utf-8").strip()
        api.version_tuple(version)
        manifest = json.loads((root / "UPDATE.json").read_text(encoding="utf-8"))
        api.validate_manifest(manifest)
        package = json.loads((root / PACKAGE).read_text(encoding="utf-8"))
        if manifest != package or manifest["version"] != version:
            errors.append("VERSION, UPDATE.json and bundled release.json are inconsistent")
        headings = re.findall(r"^## (\d+\.\d+\.\d+)\s*$", (root / "CHANGELOG.md").read_text(encoding="utf-8"), re.M)
        if not headings or headings[0] != version or len(headings) != len(set(headings)):
            errors.append("CHANGELOG latest heading must match VERSION; duplicate versions are forbidden")
    except (OSError, ValueError, KeyError, TypeError, ImportError, SyntaxError) as error:
        errors.append(f"release metadata: {error}")
    for path in project_files(root):
        relative = path.relative_to(root)
        if path.is_symlink():
            errors.append(f"source contains symlink: {relative}")
            continue
        if path.name == "SKILL.md" and path.parent.parent != root / SKILLS:
            if (path.resolve() not in valid_child_skill_files
                    and not any(part in {"evals", "assets"} for part in relative.parts)):
                errors.append(f"nested Skill is outside a valid parent deployment: {relative}")
        if path.suffix not in {".md", ".json", ".py"}:
            continue
        try:
            text = path.read_text(encoding="utf-8")
            if path.suffix == ".json":
                parsed = json.loads(text)
                if path.name == "evals.json" and "evals" in relative.parts:
                    for message in evaluation_material_errors(parsed):
                        errors.append(f"evaluation materials in {relative}: {message}")
                    for first, duplicate in duplicate_eval_cases(parsed):
                        errors.append(f"duplicate evaluation input in {relative}: {first} and {duplicate}")
            elif path.suffix == ".py":
                compile(text, str(path), "exec")
            else:
                for raw in markdown_targets(text):
                    raw = raw.strip("<>")
                    target = urlsplit(raw)
                    decoded = unquote(raw)
                    decoded_path = unquote(target.path)
                    windows_absolute = (re.match(r"^[A-Za-z]:[\\/]", decoded)
                                        or decoded.startswith("\\\\"))
                    posix_absolute = (not target.scheme and not target.netloc
                                      and decoded_path.startswith("/"))
                    if target.scheme.lower() == "file" or windows_absolute or posix_absolute:
                        errors.append(f"absolute local file link: {relative} -> {raw}")
                        continue
                    if target.scheme or target.netloc or not target.path:
                        continue
                    if re.search(r"\{[A-Z][A-Z0-9_]*\}", decoded_path):
                        errors.append(f"unexpanded path placeholder in Markdown link: {relative} -> {raw}")
                        continue
                    linked = (path.parent / decoded_path).resolve()
                    if root not in linked.parents and linked != root:
                        errors.append(f"local link leaves project: {relative} -> {raw}")
                    elif not linked.exists():
                        source = pinned_style_files.get(path.resolve())
                        if source:
                            source_link_warnings.append(
                                f"source-carried unresolved Markdown link: {relative} [{source['id']} sha256:{source['sha256']}] -> {raw}")
                        else:
                            errors.append(f"broken Markdown link: {relative} -> {raw}")
                if path.parent == root and path.name.startswith("README"):
                    commands = re.findall(r"^\|\s*/(laohu(?:-[a-z0-9]+)*)\s*\|", text, re.M)
                    for command in commands:
                        if command not in active and command not in reserved and command not in scaffold_names:
                            errors.append(f"README command has no project entry: {relative} -> {command}")
                    if re.search(r"github\.com/LaohuAD/laohu-creative-skill(?:[^s\w-]|$)", text):
                        errors.append(f"outdated repository URL: {relative}")
        except (OSError, ValueError, SyntaxError) as error:
            errors.append(f"{relative}: {error}")
    for readme_name in ("README.md", "README.en.md", "README.ja.md", "README.ko.md", "README.zh-TW.md"):
        readme = root / readme_name
        if not readme.is_file():
            continue
        readme_commands = re.findall(r"^\|\s*/(laohu(?:-[a-z0-9]+)*)\s*\|",
                                     readme.read_text(encoding="utf-8"), re.M)
        commands = set(readme_commands)
        missing_entries = sorted(set(active) - commands)
        if missing_entries:
            errors.append(f"README capability table omits formal entries: {readme_name} -> "
                          + ", ".join("/" + name for name in missing_entries))
        expected_order = [name for name in display_order_names if name in commands]
        listed_order = [name for name in readme_commands if name in set(display_order_names)]
        if listed_order != expected_order:
            errors.append(f"README capability table order differs from display order: {readme_name}")
    notes.append(f"{len(active)} public entries; {len(reserved)} reserved directories; {len(scaffolds)} explicit scaffolds (not active entries)")
    if source_link_warnings:
        notes.append(f"{len(source_link_warnings)} unresolved links carried by hash-pinned raw style-source entries are reported separately")
    notes.append("Checks cover metadata, UI fields, display-order tree and README ordering, formal-entry README coverage, declared eval materials, root-level discovery, deployed third-level boundaries, links, syntax and release consistency; not full YAML, semantic routing or creative quality.")
    return {"ok": not errors, "errors": errors, "notes": notes, "active": active,
            "reserved": reserved, "scaffolds": scaffolds,
            "sourceLinkWarnings": source_link_warnings}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--json", action="store_true")
    parser.add_argument("--test", action="store_true", help="Also run the project's offline regression suites")
    args = parser.parse_args()
    root = args.root.resolve()
    try:
        result = check_project(root)
    except (OSError, ValueError) as error:
        result = {"ok": False, "errors": [str(error)], "notes": []}
    if args.test and result["ok"]:
        suites = [SKILLS / "laohu/evals/test_discovery.py", Path("tests/test_maintenance.py"),
                  Path("tests/test_gzh_tools.py"), Path("tests/test_wedraft_themes.py"),
                  Path("tests/test_install.py"), Path("tests/test_member_update.py"),
                  SKILLS / "laohu-archive/evals/test_workspace.py",
                  SKILLS / "laohu-benchmark/evals/test_library.py",
                  SKILLS / "laohu-arrangement/evals/test_controlled_lyrics.py",
                  SKILLS / "laohu-arrangement/evals/test_yue2_abc.py",
                  SKILLS / "laohu-luna/scripts/tests/test_role_setup.py"]
        for suite in suites:
            run = subprocess.run([sys.executable, "-B", str(root / suite)], cwd=root,
                                 capture_output=True, text=True)
            if run.returncode:
                result["errors"].append(f"{suite}:\n{run.stdout}{run.stderr}")
            else:
                result["notes"].append(f"PASS: {suite}")
        result["ok"] = not result["errors"]
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print("PASS" if result["ok"] else "FAIL")
        for message in result["notes"]:
            print("INFO: " + message)
        for error in result["errors"]:
            print("ERROR: " + error)
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
