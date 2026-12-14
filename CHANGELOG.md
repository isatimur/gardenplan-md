# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-02

First release.

### Added

- Agent skill `gardenplan-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders the page.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Print-ready HTML on A4 and US Letter, landscape: a to-scale plan for each bed (rows or a square-foot grid, rectangular or round), a sowing calendar, a seed list and plant labels to cut out.
- Twelve authored plant symbols. Plants never overlap, and the scale bar is exact.
- Northern and southern calendars; months and spacings come only from the user.
- Five themes: `herbarium`, `blueprint`, `almanac`, `seedpacket` and `chalk`.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/gardenplan-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/gardenplan-md/releases/tag/v0.1.0
