# Laohu Creative Skills

[简体中文](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [繁體中文](README.zh-TW.md)

> Creative skills prepared by Laohu for AI dream makers.
>
> From topics, stories, writing, and titles to covers, images, video prompts, lyrics, arrangements, native motion graphics, and audio cuts, this toolkit covers the full creative workflow. You hold the taste and direction; AI helps move each step forward inside clear boundaries.
>
> **Laohu AI Creative Ecosystem**: This repo is the **creative brain and methods**; pair it with the local open-source workbench **[Laohu Creative Studio](https://github.com/LaohuAD/laohu-creative-studio)** for visual canvases, media generation, and local workflows; connect **[Laohu Model Hut](https://api.lao-hu.com)** for one-account, low-cost pay-as-you-go access to hundreds of models; and visit **[lao-hu.com](https://lao-hu.com/)** for showcase works, tutorials, and community.

Laohu Creative Skills is a human-centered collection of creative capabilities. It turns the work from an initial idea to a finished and organized piece into entries you can choose yourself. You decide what to make, who it is for, and which judgments must remain yours; AI helps move the work forward within that direction.

## Install locally or globally

Requires Git, Python 3.9+, and an Agent that can read local Skills. Keep one complete repository; global entries link to this same checkout, so edits take effect directly. No separate development or stable copy is required.

```bash
git clone https://github.com/LaohuAD/laohu-creative-skills.git
cd laohu-creative-skills
python3 tools/check_project.py
```

Reuse an existing full checkout instead of cloning again. For project-only use, open the repository in your Agent; if no command appears, ask it to read `.agents/skills/laohu/SKILL.md`. This keeps usage scoped to the project.

For reuse across projects, preview and register directly deployed first- and second-level entries only. Reserved folders are skipped; third-level internal specializations (including WeChat formatting under `/laohu-htmlshow`) are read on demand by their owning second-level entry and are not registered separately:

```bash
python3 tools/install.py install --host codex
python3 tools/install.py install --host codex --write
```

Use `claude` instead of `codex` for local Claude Code. Choose only your intended host. The respective user directories are `~/.agents/skills` and `~/.claude/skills`; conflicting entries are never overwritten. Reload your host and verify discovery. Keep the source directory accessible. Local registration does not install into cloud sessions or other computers; other hosts and link permissions need verification.

You can ask: “Read this README and register this existing repository globally for Codex.” Reading this README alone does not authorize installation.

Agent guide: [open or download](https://raw.githubusercontent.com/LaohuAD/laohu-creative-skills/main/docs/agent-guide.txt). You can also ask: “Read the Laohu Creative Skills Agent guide first, then help me according to its instructions.”

Inside the Laohu project, works default to `works/` (with the actual path reported), and personal preferences or local notes live in `knowledge/`. Both `works/` and user files in `knowledge/` are ignored by `.gitignore` so your private drafts and preferences stay local and are never uploaded to GitHub. Outside the repo, the Agent suggests a specific location and waits for your choice before the first save, unless you already specified it. The same work keeps its confirmed directory. External folders do not inherit this repository's Git ignores.

Use `/laohu-update` in either mode; it preserves local edits and synchronizes managed global entries. Run `python3 tools/install.py status` to inspect registration. To uninstall entries, preview `python3 tools/install.py uninstall --host codex`, then add `--write`; repository and works remain. Unregister before moving the repository, then register again. See [installation details (Chinese)](.agents/skills/laohu-update/references/installation.md).


## What You Can Make

- Develop a topic, story, or creative direction from a first idea.
- Write lyrics, articles, scripts, and other forms of text with a stronger structure and voice.
- Design titles, covers, images, and video prompts so a work is easier to notice and understand.
- Plan arrangements, organize creative assets, and build materials you can reuse.
- Study reference works, diagnose problems, and archive completed work.
- Capture useful experience so the next project starts with more clarity.

## Choose an Entry

Enter `/laohu`, or start with one of these modes. You can describe the same request in your own language:

- `/laohu 新手入门`: Learn the basics and get a first example request.
- `/laohu 能力目录`: Browse currently available skills and their uses.
- `/laohu 帮我选`: Share a goal or material to get a recommendation, its rationale, and a ready-to-send prompt.
- `/laohu 更新帮助`: Update the complete project through Git; if your customizations conflict with an official update, you decide how to merge them.

The entry reads the current skill information each time. New capabilities added to the same collection become candidates on the next scan. You decide whether to start execution.

When you know what you want to do, choose the matching command. When you only know that you want to create something, start with /laohu. It helps clarify the goal, materials, and next decision, then lets you choose the right direction.

| Command | Use it for |
| --- | --- |
| /laohu | Clarify goals, dynamically discover entries, recommend single or composed skills, and guide installation/updates |
| /laohu-audit | Evidence-based review of works, prompts, Skills, and workflows with minimal before/after diffs and change-scope gating |
| /laohu-analysis | Find the earliest leverage bottleneck, weigh tradeoffs, dissect finished deliverables, and architect asset-preserving Skill upgrades |
| /laohu-evolution | Evolve and refactor Skills/rules bottom-up with strict scope gating, positive framing, and optional two-way framework evolution |
| /laohu-story | Expand raw sparks or life slices into rich creative angles, full story structures, or non-narrative inspiration briefs |
| /laohu-writing | Write, restructure, or review WeChat articles, tutorials, spoken scripts, X/Moments short posts, and Feishu docs |
| /laohu-cover | Design feed covers, infographics/diagrams, inline explainer visuals, posters, and animation/UI styleframes |
| /laohu-image | Design single pure-visual frames (including textless covers) with lighting, composition, and Chinese positive prompts |
| /laohu-title | Craft external cover titles, platform/search/GEO publish titles, song/work/series names, and creator bios |
| /laohu-htmlshow | Turn Markdown, reports, prompts, and scripts into standalone offline HTML pages, plus on-demand WeChat article formatting |
| /laohu-assets | Screen and build reusable visual assets (default seamless 4-grid or single image) and authorized voice prompts |
| /laohu-archive | Create and reuse work folders across categories (`works/` or confirmed external paths) and reference library containers |
| /laohu-update | Clone/update the full Git repo, manage global entries, pair member devices, and control update reminders |
| /laohu-video | Auto-split scripts (default 15s, adjustable) into 4-track drama/martial-arts/VFX/animation three-part video prompts |
| /laohu-script | Develop ideas or briefs into cinema, drama, short-drama, or animation scripts with pre-design, scenes, dialogue, and handoff |
| /laohu-lyrics | Write or revise lyrics across 28 on-demand genre/language/purpose specializations with chorus hook alignment |
| /laohu-arrangement | Compose and arrange from lyrics, melody, audio, or briefs (AI music packs, blueprints, YuE2 ABC, notation/MIDI, style prompts) |
| /laohu-luna | Cross-host dual-track Commander: route engineering to GPT/Codex and aesthetic/creative work & review to Antigravity/Gemini with real-artifact acceptance and isolated testing |
| /laohu-novel | Create, continue, adapt, and revise novels from pre-design and chapter outlines to full prose |
| /laohu-topic | Top-level cross-category strategic topic planning: core needs, audience value, trend windows, and clean handoff briefs |
| /laohu-motion | Build, render, and inspect deterministic native-code `render(t)` Showreel animations and narration hybrids locally |
| /laohu-asrcut | Traceable virtual rough/fine cuts, compiled timeline, and review page from recordings, screen captures, ASR, or SRT; authorized export |
| /laohu-benchmark | Dissect works into evidence-bounded transferable methods, high-leverage variants, cross-media transfers, and local method libraries |
| /laohu-audio | Direct voice pacing, synchronized physical Foley, and dynamic music from silent picture/SRT into three-section multimodal audio model prompts · [Skill definition](.agents/skills/laohu-audio/SKILL.md) |

This table lists currently defined public entries in display order; the order is for browsing and does not set recommendation priority or a fixed workflow. The live scan can discover a newly added public entry before its table entry is updated; use the `/laohu` capability directory to check its current definition. Reserved folders are not formal capabilities. Project workspaces can discover the directly deployed entries in `.agents/skills/`. Global registration includes first- and second-level entries only; third-level internal specializations (including WeChat formatting inside `/laohu-htmlshow`) are read on demand by their owning second-level entry and are not registered separately.

Use a defined entry on its own or combine several for one project. You can use `/laohu-topic` to settle the full content direction, then decide whether to pass its brief to `/laohu-title` for title work, `/laohu-cover` for visual design, or writing; you can also use only the entry needed for the current step. You decide whether to continue, revise, or change direction at every step.

## The Laohu AI Creative Ecosystem: Four Pieces Working as One

Creating solo with AI usually breaks in two places: great ideas and prompts still force you to bounce across five cloud sites, re-upload references, and top up fragmented balances; meanwhile, running generators without clear direction just burns credits on unusable outputs.

These four pieces connect into one practical workflow—use just the piece you need today, or link them end to end:

| Piece | Role | What it solves | Link |
| --- | --- | --- | --- |
| **Laohu Creative Skills** (this repo) | **Brain & methods** | 24 modular Agent skills covering topics, writing, titles, covers, scripts, novels, lyrics, arrangements, video prompts, motion graphics, audio direction, and review | [Agent guide](docs/agent-guide.txt) |
| **Laohu Creative Studio** (local workbench) | **Hands & canvas** | Local infinite canvas, video cloning, native animation, and multimodal creation—keeping your assets, parameters, and reusable workflows on your own machine (with native Agent & `laohu-motion` support) | [GitHub](https://github.com/LaohuAD/laohu-creative-studio) |
| **Laohu Model Hut** | **Affordable model API** | One account for hundreds of text, image, video, music, and voice models—natively integrated in Creative Studio with budget-friendly low-price routes and transparent pay-as-you-go billing | [Models & Live Pricing](https://api.lao-hu.com/pricing) |
| **Laohu Website** | **Works, guides & community** | Finished AI works, step-by-step [tutorials & workflows](https://lao-hu.com/learn/), all open-source tools, and the [Dream Maker community](https://lao-hu.com/#community) | [lao-hu.com](https://lao-hu.com/) |

A typical loop:

1. **Set direction with Laohu Creative Skills**: lock your topic, script, cover concept, video prompts, or animation brief inside your Agent.
2. **Generate and iterate in Laohu Creative Studio**: bring prompts and assets into the local canvas or motion/video workbench, connect models to generate images, clips, and music, and keep every winning parameter locally.
3. **Review, polish, and archive**: return to `/laohu-audit`, `/laohu-htmlshow`, or `/laohu-archive` to refine and deliver (and pair with [CapMotion](https://github.com/LaohuAD/laohu-CapMotion) for talking-head screen tutorials).

### Want lower iteration costs for images and video? Try Creative Studio + Model Hut

Polishing a real cover, storyboard, or video clip takes multiple iterations. Pairing local **Laohu Creative Studio** with **[Laohu Model Hut](https://api.lao-hu.com)** keeps that iteration fast and inexpensive:

- **One account instead of juggling platforms**: access hundreds of mainstream image, video, music, audio, and text models from one key, natively supported under the `laohu` provider in Creative Studio.
- **Budget-friendly low-price routes, pay only for what you run**: transparent per-use pricing with low-cost tiers designed for multi-round creative iteration (check current per-model rates on the [live pricing page](https://api.lao-hu.com/pricing) before running).
- **Zero lock-in**: both open-source repos work independently with local ComfyUI, RunningHub, ModelScope, Volcengine, or any API you already use. Test Model Hut on one small task, compare quality, speed, and cost, and keep using it only if it genuinely saves you money.

Explore real works, full tutorials, and the community at **[lao-hu.com](https://lao-hu.com/)**.

## Ongoing Development

See the [changelog](CHANGELOG.md) for version changes. Ask `/laohu` for update help, or use `/laohu-update` when you want to upgrade. Maintainers can run `python3 tools/check_project.py --test`; release steps are in the [maintenance guide](docs/maintenance.md).

The project continues to improve through real creative work. If you find a problem or have a suggestion, contact Laohu through the personal website.

## License and Creative Outputs

The repository's Skills, rules, references, templates, and other project materials are licensed under CC BY-NC 4.0. Without separate permission, those repository materials themselves may not be used for commercial distribution, commercial services, or commercial products. The third-party WeChat layout assets under `.agents/skills/laohu-htmlshow/gzh` remain under their original AGPL-3.0 license (with MIT notices preserved for locally adapted WeDraft themes); see that directory's license files.

Lyrics, articles, titles, images, audio, video, scripts, and other works you create with these skills are generally not made non-commercial merely because you used the repository. Your rights to use or commercialize an output still depend on your own rights, the licenses for models and materials, platform terms, and applicable law.
