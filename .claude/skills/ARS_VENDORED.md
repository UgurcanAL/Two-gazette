# Academic Research Skills (vendored)

Source: https://github.com/Imbad0202/academic-research-skills
Commit: 97ae9e7961b6efd1faf6b3b9161c8460fa3dccd0 (v3.24.5)
License: CC-BY-NC-4.0 (see LICENSE, NOTICE.md) — non-commercial use only, attribution required.

Installed as a "skills copy" instead of a plugin, because cloud sessions cannot run `/plugin`.

Layout:
- `.claude/skills/<skill>/SKILL.md` — the 5 skills (academic-paper, academic-paper-reviewer,
  academic-pipeline, deep-research, sr-screener). The plugin's `shared/`, `scripts/`, `docs/`,
  `evals/`, `examples/` sit beside them so the skills' relative paths still resolve.
- `.claude/commands/ars-*.md` — the 16 slash commands; `${CLAUDE_PLUGIN_ROOT}` rewritten to
  `.claude/skills` and `academic-research-skills:<skill>` to `<skill>`.
- `.claude/agents/` — the 4 plugin agents.

Not included: the plugin hooks (SessionStart announce, PreToolUse write-scope guard), the
upstream repo's tests, plugin-evals, translated READMEs and CHANGELOG.

To update: re-copy from a newer upstream commit and re-apply the two path rewrites above.
