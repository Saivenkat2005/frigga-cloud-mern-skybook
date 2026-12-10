# Evidence Index

Evidence is recorded only when observed. No screenshots or recordings have been exported or archived in this assessment snapshot; references below point to contemporaneous observations and are not image files.

| Evidence ID | Date | Evidence type | Description | File/reference | Privacy/limitations |
|---|---|---|---|---|---|
| EV-001 | 2026-12-10 | Environment observation | VS Code CLI extension list returned `frigga.code0@2.3.0`. | VS Code CLI observation in assessment session | No screenshot exported. |
| EV-002 | 2026-12-10 | UI observation | CodeZero activity-bar view opened; Files, Settings, and Session Usage sections appeared. | VS Code accessibility-tree observation in assessment session | No screenshot exported. |
| EV-003 | 2026-12-10 | UI observation | CodeZero listed the original open workspace as having no remote and not indexed. | VS Code accessibility-tree observation in assessment session | Original workspace contained `.env`; it was not shared or indexed. No screenshot exported. |
| EV-004 | 2026-12-10 | Public-source observation | Public repository branch `main` was pinned at commit `10a9c0359d862a23f3ef73d104e12fc1c1524037`. | `https://github.com/Saivenkat2005/frigga-cloud-mern-skybook` | The separate clean clone matches this commit; the original workspace does not. |
| EV-005 | 2026-12-10 | UI/index observation | CodeZero listed the separate clean public clone as indexed with 65 files. | CodeZero Files view and clone at the pinned public commit | No screenshot exported. This verifies indexing only, not repository Q&A accuracy. |

## Evidence handling

Add screenshot/recording files only after actual capture, redact personal information and secrets, and update the corresponding test case reference. Do not put `.env`, credentials, tokens, private data, or sensitive account details under `evidence/`.
