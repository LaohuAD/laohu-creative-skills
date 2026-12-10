"""Offline regression tests; all fixtures stay on the project filesystem."""

import json
import hashlib
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import check_project as checker
import release

UPDATE = checker.release_api(ROOT)


def manifest(version="0.1.0"):
    return {"version": version, "notice": "A useful update", "details_url": UPDATE.DETAILS_URL}


class ProjectTests(unittest.TestCase):
    def readme(self, extra=""):
        return ("# Fixture\n\n| Command | Purpose |\n| --- | --- |\n"
                "| /laohu | Main entry |\n| /laohu-update | Update |\n" + extra)

    def setUp(self):
        (ROOT / ".cache" / "tmp").mkdir(parents=True, exist_ok=True)
        temporary = tempfile.TemporaryDirectory(prefix="maintenance fixture-中文 ", dir=ROOT / ".cache" / "tmp")
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        for name in ("AGENTS.md", "LICENSE", ".gitignore", "README.md", "README.en.md",
                     "README.ja.md", "README.ko.md", "README.zh-TW.md"):
            (self.root / name).write_text(self.readme(), encoding="utf-8")
        (self.root / "docs").mkdir()
        (self.root / "docs/runtime.md").write_text("# Runtime fixture\n")
        (self.root / "docs/skill-display-order.json").write_text(json.dumps({"items": [{
            "command": "/laohu", "label": "Root", "children": [
                {"command": "/laohu-update", "label": "Update"},
            ],
        }]}), encoding="utf-8")
        for script in ("list-skills.py", "check-update.py"):
            target = self.root / checker.SKILLS / "laohu/scripts" / script
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / checker.SKILLS / "laohu/scripts" / script, target)
        for name in ("laohu", "laohu-update"):
            self.entry(name)
        (self.root / "VERSION").write_text("0.1.0\n", encoding="utf-8")
        (self.root / "CHANGELOG.md").write_text("# Versions\n\n## 0.1.0\n\n- Initial\n", encoding="utf-8")
        for path in (self.root / "UPDATE.json", self.root / checker.PACKAGE):
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(json.dumps(manifest()), encoding="utf-8")

    def test_private_libraries_are_not_skill_definitions(self):
        host = self.root / checker.SKILLS / "laohu-motion"
        child = host / "skills/laohu-motion-example"
        for owner in (host, child):
            owner.mkdir(parents=True, exist_ok=True)
            (owner / "SKILL.md").touch()
        libraries = [host / "benchmark", child / "benchmark",
                     host / "assets/motion-library/openmotion"]
        for library in libraries:
            library.mkdir(parents=True)
            (library / "SKILL.md").write_text("Third-party study material")
        tracked = set(checker.project_files(self.root))
        self.assertTrue(all(library / "SKILL.md" not in tracked for library in libraries))
        self.assertIn(child / "SKILL.md", tracked)
        self.assertEqual(checker.child_file_errors(child), [])
        (child / "extra.md").touch()
        self.assertTrue(checker.child_file_errors(child))

    def entry(self, name):
        path = self.root / checker.SKILLS / name / "SKILL.md"
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(f"---\nname: {name}\ndescription: Use when needed\n---\n# Task\nRead `{{SKILL_DIR}}/../../../docs/runtime.md`.\n", encoding="utf-8")
        ui = path.parent / "agents/openai.yaml"
        ui.parent.mkdir(exist_ok=True)
        ui.write_text(f'interface:\n  display_name: "{name} | 测试助手"\n'
                      '  short_description: "A focused helper for this test task"\n'
                      f'  default_prompt: "Use ${name} for this task."\n', encoding="utf-8")
        if name not in {"laohu", "laohu-update"}:
            for readme_name in ("README.md", "README.en.md", "README.ja.md", "README.ko.md", "README.zh-TW.md"):
                readme = self.root / readme_name
                if f"| /{name} |" not in readme.read_text(encoding="utf-8"):
                    with readme.open("a", encoding="utf-8") as handle:
                        handle.write(f"| /{name} | Test entry |\n")
        return path

    def scaffold(self, path, title="测试能力"):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(f"# {title}（框架待填充）\n\n## 输入\n\n### 输出\n", encoding="utf-8")
        return path

    def test_executable_eval_requires_actual_materials(self):
        data = {"cases": [{"id": "write", "execution_mode": "write", "prompt": "preserve exceptions"}]}
        self.assertTrue(checker.evaluation_material_errors(data))
        case = data["cases"][0]
        case.update(fixture_setup={"files": {"target.md": "Original text"}}, input_files=["target.md"])
        self.assertEqual(checker.evaluation_material_errors(data), [])
        case["input_files"] = ["missing.md"]
        self.assertTrue(checker.evaluation_material_errors(data))
        case["fixture_setup"]["files"]["../outside"] = "bad"
        self.assertTrue(any("invalid fixture" in e for e in checker.evaluation_material_errors(data)))
        self.assertEqual(checker.evaluation_material_errors({"cases": [{"prompt": "Which skill?"}]}), [])

    def test_distinct_fixtures_are_distinct_inputs(self):
        first = {"id": "a", "prompt": "edit", "fixture_setup": {"files": {"a.md": "one"}}}
        second = {"id": "b", "prompt": "edit", "fixture_setup": {"files": {"a.md": "two"}}}
        self.assertEqual(checker.duplicate_eval_cases({"cases": [first, second]}), [])

    def test_missing_ui_metadata_fails(self):
        path = self.entry("laohu-test")
        (path.parent / "agents/openai.yaml").unlink()
        self.assertTrue(any("openai.yaml" in e for e in checker.check_project(self.root)["errors"]))

    def test_ui_prompt_must_match_exact_skill_name(self):
        path = self.entry("laohu-test").parent / "agents/openai.yaml"
        path.write_text(path.read_text().replace("$laohu-test", "$laohu-test-other"))
        self.assertTrue(any("default_prompt" in e for e in checker.check_project(self.root)["errors"]))

    def test_ui_display_name_requires_exact_prefix_and_chinese_name(self):
        path = self.entry("laohu-test").parent / "agents/openai.yaml"
        original = path.read_text()
        for bad in ('"Other | 测试助手"', '"laohu-test | "', '"laohu-test | English"',
                    '"laohu-test laohu-test | 测试助手"'):
            with self.subTest(bad=bad):
                path.write_text(original.replace('"laohu-test | 测试助手"', bad))
                self.assertTrue(any("display_name" in e for e in checker.check_project(self.root)["errors"]))
        path.write_text(original)

    def test_ui_short_description_and_required_fields(self):
        path = self.entry("laohu-test").parent / "agents/openai.yaml"
        original = path.read_text()
        path.write_text(original.replace("A focused helper for this test task", "short"))
        self.assertTrue(any("25-64" in e for e in checker.check_project(self.root)["errors"]))
        path.write_text("\n".join(line for line in original.splitlines()
                                     if not line.startswith("  display_name:")) + "\n")
        self.assertTrue(any("display_name" in e for e in checker.check_project(self.root)["errors"]))

    def test_ui_other_settings_are_preserved(self):
        path = self.entry("laohu-test").parent / "agents/openai.yaml"
        text = path.read_text() + 'policy:\n  allow_implicit_invocation: true\n'
        path.write_text(text)
        self.assertTrue(checker.check_project(self.root)["ok"])
        self.assertEqual(path.read_text(), text)

    def test_empty_reservations_and_user_assets_are_not_errors(self):
        (self.root / checker.SKILLS / "laohu-future").mkdir()
        private = self.root / "knowledge" / "private.json"
        private.parent.mkdir()
        private.write_text("invalid JSON is outside scope", encoding="utf-8")
        report = checker.check_project(self.root)
        self.assertTrue(report["ok"], report["errors"])
        self.assertEqual(report["reserved"], ["laohu-future"])

    def test_nonempty_missing_entry_is_error(self):
        path = self.root / checker.SKILLS / "laohu-incomplete" / "references"
        path.mkdir(parents=True)
        self.assertFalse(checker.check_project(self.root)["ok"])

    def test_malformed_and_mismatched_metadata(self):
        path = self.entry("laohu-test")
        path.write_text("---\nname: laohu-other\ndescription: test\n---\n# Task\n", encoding="utf-8")
        self.assertTrue(any("mismatch" in e for e in checker.check_project(self.root)["errors"]))

    def test_nested_skill_is_error(self):
        path = self.root / checker.SKILLS / "laohu" / "laohu-inner" / "SKILL.md"
        path.parent.mkdir()
        path.write_text("# Wrong place", encoding="utf-8")
        self.assertTrue(any("nested Skill" in e for e in checker.check_project(self.root)["errors"]))

    def test_explicit_parent_and_child_scaffolds_are_structural_reservations(self):
        parent = self.scaffold(self.root / checker.SKILLS / "laohu-assets" / "SKILL.md", "资产创作")
        child = self.scaffold(parent.parent / "skills" / "laohu-assets-character" / "SKILL.md", "人物资产")
        report = checker.check_project(self.root)
        self.assertTrue(report["ok"], report["errors"])
        self.assertEqual(report["active"], ["laohu", "laohu-update"])
        self.assertEqual(set(report["scaffolds"]), {
            parent.relative_to(self.root).as_posix(), child.relative_to(self.root).as_posix()})
        discovery = checker.load_module(self.root / checker.SKILLS / "laohu/scripts/list-skills.py", "test_discovery")
        self.assertNotIn("laohu-assets", [item["name"] for item in discovery.discover(self.root / checker.SKILLS)["skills"]])

    def test_identity_metadata_scaffold_is_reserved_and_invalid_marked_drafts_fail(self):
        path = self.scaffold(self.root / checker.SKILLS / "laohu-title" / "SKILL.md", "标题框架")
        path.write_text(
            "---\nname: laohu-title\ndescription: A draft identity only\n---\n"
            "# 标题框架（框架待填充）\n\n## 职责\n",
            encoding="utf-8")
        report = checker.check_project(self.root)
        self.assertTrue(report["ok"], report["errors"])
        self.assertNotIn("laohu-title", report["active"])
        self.assertIn(path.relative_to(self.root).as_posix(), report["scaffolds"])
        discovery = checker.load_module(self.root / checker.SKILLS / "laohu/scripts/list-skills.py", "metadata_draft_discovery")
        self.assertNotIn("laohu-title", [item["name"] for item in discovery.discover(self.root / checker.SKILLS)["skills"]])

        for content in (
            "---\nname: laohu-title\ndescription: Draft\nversion: 1\n---\n# 标题框架（框架待填充）\n\n## 职责\n",
            "---\nname: laohu-other\ndescription: Draft\n---\n# 标题框架（框架待填充）\n\n## 职责\n",
            "---\nname: laohu-title\ndescription: Draft\n---\n# 标题框架（框架待填充）\n\n执行正文\n",
            "---\nname: laohu-title\ndescription: Draft\n---\n前置正文\n\n# 标题框架（框架待填充）\n\n## 职责\n",
            "---\nname: laohu-title\ndescription: Draft\n---\n<!-- 前置注释 -->\n\n# 标题框架（框架待填充）\n\n## 职责\n",
        ):
            with self.subTest(content=content):
                path.write_text(content, encoding="utf-8")
                report = checker.check_project(self.root)
                self.assertFalse(report["ok"])
                self.assertNotIn("laohu-title", report["active"])
                self.assertTrue(any("invalid Skill scaffold" in error for error in report["errors"]))

    def test_scaffold_can_start_with_peer_responsibility_headings(self):
        path = self.root / checker.SKILLS / "laohu-lyrics" / "SKILL.md"
        path.parent.mkdir(parents=True)
        path.write_text(
            "---\nname: laohu-lyrics\ndescription: Draft identity\n---\n"
            "# 人设与解决核心（框架待填充）\n\n## 专业判断\n"
            "# 沟通\n\n## 需求分析\n# 确定内容\n\n## 第一步\n",
            encoding="utf-8")
        report = checker.check_project(self.root)
        self.assertTrue(report["ok"], report["errors"])
        self.assertIn(path.relative_to(self.root).as_posix(), report["scaffolds"])
        discovery = checker.load_module(
            self.root / checker.SKILLS / "laohu/scripts/list-skills.py", "peer_heading_discovery")
        self.assertNotIn("laohu-lyrics", [item["name"] for item in
                         discovery.discover(self.root / checker.SKILLS)["skills"]])
        with path.open("a", encoding="utf-8") as handle:
            handle.write("执行正文\n")
        report = checker.check_project(self.root)
        self.assertFalse(report["ok"])
        self.assertNotIn("laohu-lyrics", report["active"])

    def test_scaffold_name_and_parent_identity_are_enforced(self):
        self.scaffold(self.root / checker.SKILLS / "invalid-name" / "SKILL.md")
        report = checker.check_project(self.root)
        self.assertTrue(any("scaffold directory name is invalid" in error for error in report["errors"]))

        bad_main_child = self.root / checker.SKILLS / "laohu" / "skills" / "laohu-child" / "SKILL.md"
        bad_main_child.parent.mkdir(parents=True)
        bad_main_child.write_text(
            "---\nname: laohu-child\ndescription: Incorrectly attached\n---\n# Child\n", encoding="utf-8")
        report = checker.check_project(self.root)
        self.assertTrue(any("parent is not a valid public entry" in error for error in report["errors"]))

    def test_formal_child_cannot_be_owned_by_scaffold_parent(self):
        parent = self.scaffold(self.root / checker.SKILLS / "laohu-assets" / "SKILL.md", "资产创作")
        child = parent.parent / "skills" / "laohu-assets-character" / "SKILL.md"
        child.parent.mkdir(parents=True)
        child.write_text(
            "---\nname: laohu-assets-character\ndescription: Character configuration\n---\n# Character\n",
            encoding="utf-8")
        self.assertTrue(any("formal third-level Skill cannot be deployed by a scaffold parent"
                            in error for error in checker.check_project(self.root)["errors"]))

    def test_frontmatter_free_non_scaffold_is_not_exempt(self):
        path = self.root / checker.SKILLS / "laohu-assets" / "SKILL.md"
        path.parent.mkdir(parents=True)
        path.write_text("# 资产创作\n\n## 输入\n", encoding="utf-8")
        self.assertTrue(any("frontmatter" in error for error in checker.check_project(self.root)["errors"]))

    def test_formal_third_level_is_valid_but_not_public_or_ui_bearing(self):
        parent = self.entry("laohu-assets")
        child = parent.parent / "skills" / "laohu-assets-character" / "SKILL.md"
        child.parent.mkdir(parents=True)
        child.write_text("---\nname: laohu-assets-character\ndescription: Character configuration\n---\n# Character\n",
                         encoding="utf-8")
        report = checker.check_project(self.root)
        self.assertTrue(report["ok"], report["errors"])
        self.assertNotIn("laohu-assets-character", report["active"])
        discovery = checker.load_module(self.root / checker.SKILLS / "laohu/scripts/list-skills.py", "test_deployed_discovery")
        self.assertNotIn("laohu-assets-character", [item["name"] for item in discovery.discover(self.root / checker.SKILLS)["skills"]])

    def test_formal_parent_may_hold_a_child_scaffold(self):
        parent = self.entry("laohu-assets")
        child = self.scaffold(parent.parent / "skills" / "laohu-assets-character" / "SKILL.md", "人物资产")
        report = checker.check_project(self.root)
        self.assertTrue(report["ok"], report["errors"])
        self.assertIn(child.relative_to(self.root).as_posix(), report["scaffolds"])

    def test_third_level_requires_matching_metadata_and_single_file_boundary(self):
        parent = self.entry("laohu-assets")
        child = parent.parent / "skills" / "laohu-assets-character"
        skill = child / "SKILL.md"
        skill.parent.mkdir(parents=True)
        skill.write_text("---\nname: laohu-other\ndescription: Character configuration\n---\n# Character\n",
                         encoding="utf-8")
        self.assertTrue(any("directory name and frontmatter name differ" in error
                            for error in checker.check_project(self.root)["errors"]))
        skill.write_text("---\nname: laohu-assets-character\ndescription: Character configuration\n---\n# Character\n",
                         encoding="utf-8")
        extra = child / "references" / "method.md"
        extra.parent.mkdir()
        extra.write_text("# Should not be here\n", encoding="utf-8")
        self.assertTrue(any("third-level Skill contains" in error
                            for error in checker.check_project(self.root)["errors"]))

    def test_only_one_deployment_level_is_allowed(self):
        parent = self.entry("laohu-assets")
        child = parent.parent / "skills" / "laohu-assets-character"
        skill = child / "SKILL.md"
        skill.parent.mkdir(parents=True)
        skill.write_text("---\nname: laohu-assets-character\ndescription: Character configuration\n---\n# Character\n",
                         encoding="utf-8")
        grandchild = child / "skills" / "laohu-assets-character-detail" / "SKILL.md"
        grandchild.parent.mkdir(parents=True)
        grandchild.write_text("---\nname: laohu-assets-character-detail\ndescription: Too deep\n---\n# Detail\n",
                              encoding="utf-8")
        errors = checker.check_project(self.root)["errors"]
        self.assertTrue(any("third-level Skill contains a nested directory" in error for error in errors), errors)
        self.assertTrue(any("outside a valid parent deployment" in error for error in errors), errors)

    def test_internal_child_name_extends_its_parent_by_one_segment(self):
        parent = self.entry("laohu-assets")
        child = parent.parent / "skills" / "laohu-character" / "SKILL.md"
        child.parent.mkdir(parents=True)
        child.write_text("---\nname: laohu-character\ndescription: Character configuration\n---\n# Character\n",
                         encoding="utf-8")
        errors = checker.check_project(self.root)["errors"]
        self.assertTrue(any("must extend its parent name by exactly one segment" in error
                            for error in errors), errors)

    def test_four_segment_formal_names_fail_for_public_and_internal_skills(self):
        parent = self.entry("laohu-assets")
        nested = parent.parent / "skills" / "laohu-assets-character-scene" / "SKILL.md"
        nested.parent.mkdir(parents=True)
        nested.write_text(
            "---\nname: laohu-assets-character-scene\ndescription: Too many segments\n---\n# Scene\n",
            encoding="utf-8")
        errors = checker.check_project(self.root)["errors"]
        self.assertTrue(any("at most three hyphen-separated segments" in error for error in errors), errors)

        import shutil
        shutil.rmtree(nested.parent)
        self.entry("laohu-example-too-many")
        errors = checker.check_project(self.root)["errors"]
        self.assertTrue(any("at most three hyphen-separated segments" in error for error in errors), errors)

    def test_markdown_links_ignore_code_but_catch_missing_files(self):
        text = self.readme('`[example](missing.md)`\n```md\n[x](missing.md)\n'
                           '[placeholder]({SKILL_DIR}/missing.md) [absolute](/Users/example/file.md)\n'
                           '```\n[real](LICENSE)\n')
        (self.root / "README.md").write_text(text, encoding="utf-8")
        self.assertTrue(checker.check_project(self.root)["ok"])
        with (self.root / "README.md").open("a", encoding="utf-8") as handle:
            handle.write("[broken](missing.md)\n")
        self.assertTrue(any("broken Markdown" in e for e in checker.check_project(self.root)["errors"]))

    def test_only_exact_hash_pinned_raw_style_entries_report_source_links_separately(self):
        styles = self.root / checker.STYLE_INDEX.parent
        entries = styles / "entries"
        entries.mkdir(parents=True)
        l1 = "[source demo](DEMO.md)\n"
        l2 = "[source rubric](rubric.md)\n"
        (entries / "L1.md").write_text(l1, encoding="utf-8")
        (entries / "L2.md").write_text(l2, encoding="utf-8")
        hash_l1 = hashlib.sha256(l1.encode("utf-8")).hexdigest()
        hash_l2 = hashlib.sha256(l2.encode("utf-8")).hexdigest()
        index = {
            "format": "laohu.motion.style-library/1",
            "source": {
                "repository": checker.STYLE_SOURCE_REPOSITORY,
                "commit": checker.STYLE_SOURCE_COMMIT,
                "sourceIndexSha256": checker.STYLE_SOURCE_INDEX_SHA256,
            },
            "entries": [
                {"id": "L1", "contentPath": "entries/L1.md", "sourceSha256": hash_l1,
                 "localSha256": hash_l1},
                {"id": "L2", "contentPath": "entries/L2.md", "sourceSha256": "0" * 64,
                 "localSha256": hash_l2},
            ],
        }
        index_bytes = (json.dumps(index, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
        index_path = styles / "index.json"
        index_path.write_bytes(index_bytes)
        with patch.object(checker, "STYLE_INDEX_SHA256", hashlib.sha256(index_bytes).hexdigest()):
            report = checker.check_project(self.root)
            self.assertTrue(any("source-carried unresolved Markdown link" in item and "L1" in item
                                for item in report["sourceLinkWarnings"]), report)
            self.assertFalse(any("entries/L1.md" in item for item in report["errors"]), report["errors"])
            self.assertTrue(any("broken Markdown" in item and "entries/L2.md" in item
                                for item in report["errors"]), report["errors"])

            authored = self.entry("laohu-test")
            with authored.open("a", encoding="utf-8") as handle:
                handle.write("[authored missing link](references/missing.md)\n")
            report = checker.check_project(self.root)
            self.assertTrue(any("broken Markdown" in item and "laohu-test/SKILL.md" in item
                                for item in report["errors"]), report["errors"])

            (entries / "L1.md").write_text("[tampered](changed.md)\n", encoding="utf-8")
            report = checker.check_project(self.root)
            self.assertFalse(any("L1" in item for item in report["sourceLinkWarnings"]), report)
            self.assertTrue(any("broken Markdown" in item and "entries/L1.md" in item
                                for item in report["errors"]), report["errors"])

            (entries / "L1.md").write_text(l1, encoding="utf-8")
            index_path.write_bytes(index_bytes + b" ")
            report = checker.check_project(self.root)
            self.assertEqual(report["sourceLinkWarnings"], [])
            self.assertTrue(any("broken Markdown" in item and "entries/L1.md" in item
                                for item in report["errors"]), report)

    def test_checked_in_mixed_style_index_does_not_use_legacy_raw_source_link_exemption(self):
        index_path = ROOT / checker.STYLE_INDEX
        if not index_path.exists():
            self.assertEqual(checker.pinned_raw_style_entries(ROOT), {})
            report = checker.check_project(ROOT)
            self.assertTrue(report["ok"], report["errors"])
            self.assertEqual(report["sourceLinkWarnings"], [])
            return
        raw = index_path.read_bytes()
        index = json.loads(raw)
        self.assertNotEqual(hashlib.sha256(raw).hexdigest(), checker.STYLE_INDEX_SHA256,
                            "the mixed ordinary index is not the legacy byte-preserved source index")
        self.assertEqual(index.get("source", {}).get("repository"), checker.STYLE_SOURCE_REPOSITORY)
        self.assertEqual(index.get("source", {}).get("commit"), checker.STYLE_SOURCE_COMMIT)
        self.assertEqual(index.get("source", {}).get("sourceIndexSha256"), checker.STYLE_SOURCE_INDEX_SHA256)
        source_set_counts = {}
        for entry in index.get("entries", []):
            source_set = entry.get("sourceSet")
            source_set_counts[source_set] = source_set_counts.get(source_set, 0) + 1
        self.assertEqual(index.get("coverage", {}).get("sourceSet"), source_set_counts)
        self.assertEqual(source_set_counts.get("original"), 43)
        self.assertGreater(source_set_counts.get("new", 0), 0)
        self.assertEqual(checker.pinned_raw_style_entries(ROOT), {},
                         "transcribed additions and original references in a mixed index are not the old raw-source index")
        report = checker.check_project(ROOT)
        self.assertTrue(report["ok"], report["errors"])
        self.assertEqual(report["sourceLinkWarnings"], [],
                         "checked-in style references are checked by normal local Markdown-link rules")

    def test_unexpanded_path_placeholder_in_markdown_link_fails(self):
        path = self.entry("laohu-test")
        with path.open("a", encoding="utf-8") as handle:
            handle.write("\n[placeholder]({SKILL_DIR}/../../../docs/runtime.md)\n")
            handle.write("[encoded placeholder](%7BSKILL_DIR%7D/../../../docs/runtime.md)\n")
            handle.write("`[inline example]({PROJECT_ROOT}/missing.md)`\n")
        errors = checker.check_project(self.root)["errors"]
        self.assertEqual(sum("unexpanded path placeholder" in error for error in errors), 2, errors)

    def test_markdown_absolute_local_targets_fail(self):
        targets = (
            "/Users/example/file.md",
            "%2FUsers%2Fexample%2Ffile.md",
            "C:/Users/example/file.md",
            r"C:\Users\example\file.md",
            r"\\server\share\file.md",
            "file:///Users/example/file.md",
            "file:///C:/Users/example/file.md",
        )
        readme = self.root / "README.md"
        existing_absolute = (self.root / "LICENSE").resolve()
        readme.write_text(self.readme(f"[existing absolute](<{existing_absolute}>)\n"), encoding="utf-8")
        errors = checker.check_project(self.root)["errors"]
        self.assertTrue(any("absolute local file link" in error for error in errors), errors)
        for target in targets:
            with self.subTest(target=target):
                readme.write_text(self.readme(f"[local]({target})\n"), encoding="utf-8")
                errors = checker.check_project(self.root)["errors"]
                self.assertTrue(any("absolute local file link" in error for error in errors),
                                (target, errors))

    def test_relative_links_resolve_from_source_and_decode_urls_under_unicode_space_root(self):
        self.assertIn(" ", str(self.root))
        self.assertTrue(any("\u4e00" <= char <= "\u9fff" for char in str(self.root)))
        target = self.root / "docs" / "中文 文件.md"
        target.write_text("# Chinese file\n", encoding="utf-8")
        path = self.entry("laohu-test")
        same_skill = path.parent / "references" / "local.md"
        same_skill.parent.mkdir()
        same_skill.write_text("# Local reference\n\n[entry](../SKILL.md)\n", encoding="utf-8")
        with path.open("a", encoding="utf-8") as handle:
            handle.write("\n[reference](references/local.md)\n")
            handle.write("[cross-directory](../../../docs/%E4%B8%AD%E6%96%87%20%E6%96%87%E4%BB%B6.md#section)\n")
            handle.write("[external](https://example.com/{resource}) [anchor](#section)\n")
        report = checker.check_project(self.root)
        self.assertTrue(report["ok"], report["errors"])

    def test_json_python_and_unknown_readme_command_fail(self):
        (self.root / "bad.json").write_text("{", encoding="utf-8")
        (self.root / "bad.py").write_text("def fail(:", encoding="utf-8")
        (self.root / "README.md").write_text(self.readme("| /laohu-nonexistent | test |\n"), encoding="utf-8")
        self.assertEqual(len(checker.check_project(self.root)["errors"]), 3)

    def test_readme_catalog_must_cover_formal_entries_but_not_reservations(self):
        self.entry("laohu-test")
        for readme_name in ("README.md", "README.en.md", "README.ja.md", "README.ko.md", "README.zh-TW.md"):
            path = self.root / readme_name
            path.write_text("\n".join(line for line in path.read_text(encoding="utf-8").splitlines()
                                         if "| /laohu-test |" not in line) + "\n", encoding="utf-8")
        report = checker.check_project(self.root)
        self.assertTrue(any("README capability table omits" in e for e in report["errors"]))
        for name in ("README.md", "README.en.md", "README.ja.md", "README.ko.md", "README.zh-TW.md"):
            path = self.root / name
            path.write_text(path.read_text() + "| /laohu-test | Test |\n", encoding="utf-8")
        (self.root / checker.SKILLS / "laohu-future").mkdir()
        report = checker.check_project(self.root)
        self.assertTrue(report["ok"], report["errors"])
        self.assertEqual(report["reserved"], ["laohu-future"])

    def test_readme_capability_table_follows_display_order(self):
        (self.root / "README.md").write_text(
            "# Fixture\n\n| Command | Purpose |\n| --- | --- |\n"
            "| /laohu-update | Update |\n| /laohu | Main entry |\n", encoding="utf-8")
        errors = checker.check_project(self.root)["errors"]
        self.assertTrue(any("README capability table order differs" in error for error in errors), errors)

    def test_display_order_cannot_reference_reserved_entries(self):
        (self.root / checker.SKILLS / "laohu-future").mkdir()
        manifest_path = self.root / "docs/skill-display-order.json"
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
        data["items"][0]["children"].append({"command": "/laohu-future", "label": "Future"})
        manifest_path.write_text(json.dumps(data), encoding="utf-8")
        errors = checker.check_project(self.root)["errors"]
        self.assertTrue(any("display order references non-formal entries" in error for error in errors), errors)

    def test_display_order_parent_must_match_discovered_parent(self):
        self.entry("laohu-htmlshow-gzh")
        private_parent = self.root / checker.SKILLS / "laohu-htmlshow"
        private_parent.mkdir()
        (private_parent / ".local-only").write_text("private", encoding="utf-8")
        manifest_path = self.root / "docs/skill-display-order.json"
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
        data["items"][0]["children"].append({
            "command": "/laohu-htmlshow", "label": "HTML", "children": [
                {"command": "/laohu-htmlshow-gzh", "label": "WeChat"},
            ],
        })
        manifest_path.write_text(json.dumps(data), encoding="utf-8")
        errors = checker.check_project(self.root)["errors"]
        self.assertTrue(any("display order parent differs from discovery" in error for error in errors), errors)

    def test_duplicate_eval_input_rejects_only_same_prompt_context_and_files(self):
        path = self.root / checker.SKILLS / "laohu/evals/evals.json"
        path.parent.mkdir(parents=True, exist_ok=True)
        first = {"id": "first", "prompt": "do this", "context": "A", "input_files": ["a.md"]}
        second = {"id": "second", "prompt": "do this", "context": "A", "input_files": ["a.md"]}
        path.write_text(json.dumps({"cases": [first, second]}), encoding="utf-8")
        report = checker.check_project(self.root)
        self.assertTrue(any("duplicate evaluation input" in e for e in report["errors"]))
        second["context"] = "B"
        path.write_text(json.dumps({"cases": [first, second]}), encoding="utf-8")
        self.assertFalse(any("duplicate evaluation input" in e for e in checker.check_project(self.root)["errors"]))

    def test_version_drift_is_error(self):
        (self.root / "VERSION").write_text("0.2.0\n", encoding="utf-8")
        self.assertTrue(any("inconsistent" in e for e in checker.check_project(self.root)["errors"]))

    def test_release_preview_does_not_write(self):
        before = {p: p.read_bytes() for p in checker.project_files(self.root)}
        result = release.prepare(self.root, "0.1.1", "Improved checks", "- Fix a real defect")
        self.assertFalse(result["written"])
        self.assertTrue(all(p.read_bytes() == data for p, data in before.items()))

    def test_release_write_syncs_and_keeps_history(self):
        release.prepare(self.root, "0.1.1", "Improved checks", "- Fix a real defect", write=True)
        self.assertTrue(checker.check_project(self.root)["ok"])
        self.assertEqual((self.root / "VERSION").read_text().strip(), "0.1.1")
        self.assertIn("## 0.1.0", (self.root / "CHANGELOG.md").read_text())

    def test_release_rejects_downgrade_and_duplicate(self):
        for version in ("0.0.9", "0.1.0", "01.1.0", "1.0.0-beta"):
            with self.subTest(version=version), self.assertRaises(ValueError):
                release.prepare(self.root, version, "A notice", "- Change", write=True)

    def test_release_rolls_back_postcheck_failure(self):
        before = {p: p.read_bytes() for p in checker.project_files(self.root)}
        with self.assertRaises(ValueError):
            release.prepare(self.root, "0.1.1", "A notice", "- [bad](missing.md)", write=True)
        self.assertTrue(all(p.read_bytes() == data for p, data in before.items()))

    def test_release_rolls_back_partial_write_failure(self):
        before = {p: p.read_bytes() for p in checker.project_files(self.root)}
        original = release.write_file
        count = 0

        def fail_once(path, data):
            nonlocal count
            count += 1
            if count == 2:
                raise OSError("simulated write failure")
            original(path, data)

        with patch.object(release, "write_file", side_effect=fail_once), self.assertRaises(OSError):
            release.prepare(self.root, "0.1.1", "A notice", "- Change", write=True)
        self.assertTrue(all(p.read_bytes() == data for p, data in before.items()))


class UpdateTests(unittest.TestCase):
    def setUp(self):
        (ROOT / ".cache" / "tmp").mkdir(parents=True, exist_ok=True)
        temporary = tempfile.TemporaryDirectory(prefix="update-check-", dir=ROOT / ".cache" / "tmp")
        self.addCleanup(temporary.cleanup)
        self.cache = Path(temporary.name) / "cache"

    def test_numeric_comparison(self):
        self.assertGreater(UPDATE.version_tuple("0.10.0"), UPDATE.version_tuple("0.9.99"))
        for remote, status in (("0.1.1", "newer"), ("0.1.0", "not_newer"), ("0.0.9", "not_newer")):
            result = UPDATE.check(manifest(), self.cache, force=True, fetch=lambda: manifest(remote))
            self.assertEqual(result["status"], status)

    def test_offline_and_unconfigured_cache_do_not_fetch(self):
        fetch = Mock()
        self.assertEqual(UPDATE.check(manifest(), self.cache, offline=True, fetch=fetch)["status"], "offline")
        self.assertEqual(UPDATE.check(manifest(), None, fetch=fetch)["status"], "skipped")
        fetch.assert_not_called()
        self.assertFalse(self.cache.exists())

    def test_daily_cache_force_and_version_change(self):
        fetch = Mock(return_value=manifest("0.2.0"))
        UPDATE.check(manifest(), self.cache, now=100000, fetch=fetch)
        self.assertEqual(UPDATE.check(manifest(), self.cache, now=100001, fetch=fetch)["status"], "cached")
        self.assertEqual(fetch.call_count, 1)
        UPDATE.check(manifest(), self.cache, force=True, now=100002, fetch=fetch)
        UPDATE.check(manifest("0.1.1"), self.cache, now=100003, fetch=fetch)
        UPDATE.check(manifest("0.1.1"), self.cache, now=200000, fetch=fetch)
        self.assertEqual(fetch.call_count, 4)

    def test_network_failure_also_throttles(self):
        fetch = Mock(side_effect=OSError("offline"))
        self.assertEqual(UPDATE.check(manifest(), self.cache, now=100000, fetch=fetch)["status"], "unavailable")
        self.assertEqual(UPDATE.check(manifest(), self.cache, now=100001, fetch=fetch)["status"], "cached")
        self.assertEqual(fetch.call_count, 1)

    def test_invalid_remote_payloads_do_not_announce(self):
        payloads = [None, [], {}, dict(manifest(), version="x"),
                    dict(manifest(), notice="line\nbreak"), dict(manifest(), details_url="https://example.com")]
        for payload in payloads:
            with self.subTest(payload=payload):
                result = UPDATE.check(manifest(), self.cache, force=True, fetch=lambda: payload)
                self.assertEqual(result["status"], "unavailable")

    def test_corrupt_cache_can_recover(self):
        self.cache.mkdir()
        (self.cache / "check.json").write_text("[]", encoding="utf-8")
        result = UPDATE.check(manifest(), self.cache, fetch=lambda: manifest("0.2.0"))
        self.assertEqual(result["status"], "newer")


if __name__ == "__main__":
    unittest.main()
