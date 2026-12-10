# Environment and Setup Report

**Assessment date:** 2026-12-10
**Product under test:** Code0 VS Code extension (`frigga.code0`; display name shown in VS Code: CodeZero)
**Test repository:** Public SkyBook repository, used as test data rather than the product under test.

## Environment inventory

| Item | Recorded value |
|---|---|
| Operating system | Microsoft Windows 11 Home Single Language, version 10.0.26200, build 26200 |
| Visual Studio Code | 1.148.0, x64; commit `661626d0e72f97806550790a98fb87116c9db825` |
| Code0 extension | `frigga.code0` version `2.3.0`, returned by the VS Code extension list |
| Installation method | Not recorded. The extension is installed in the inspected VS Code profile. |
| Activation | CodeZero activity-bar view opened successfully. |
| Onboarding/authentication outcome | Not recorded. No authentication workflow was submitted or verified. |
| Selected public repository | `https://github.com/Saivenkat2005/frigga-cloud-mern-skybook` |
| Public repository branch and commit | `main`, `10a9c0359d862a23f3ef73d104e12fc1c1524037` |
| GitHub observation date | 2026-12-10 |
| Original VS Code workspace | The opened folder is not the GitHub checkout and has no remote. It contains `.env`; its contents were not inspected and the folder was not shared. |
| Separate clean clone | `C:\Resume\FRigga\Project-github`, branch `main`, matching the pinned commit and using the expected GitHub remote. No `.env`, `node_modules`, or generated build output was present. |
| CodeZero repository/index state | The original open workspace remained unindexed. The separate clean public clone was listed as indexed with 65 files. |
| Network/service conditions | Public GitHub metadata was retrievable. CodeZero indexing completed; no repository Q&A prompt was submitted, so answer-service behavior was not evaluated. |

## Data handling

Only the separate clean public clone was added to the CodeZero graph. The original workspace, which contains `.env`, was not indexed. The clone was checked for `.env`, `node_modules`, and generated build output before indexing. No credentials or private environment values were included in the repository content submitted for indexing.

## Setup outcome

Extension presence, view activation, index-state reporting, and indexing of the clean public clone were verified. The clone's 65-file index is a setup result only. Authentication, onboarding details, repository Q&A, and CodeZero AI responses remain unverified; no product defect is inferred from those untested areas.

## Evidence

- `EV-001`: VS Code CLI extension listing returned `frigga.code0@2.3.0`.
- `EV-002`: CodeZero activity-bar view opened in the selected VS Code window.
- `EV-003`: CodeZero identified the original open workspace as having no remote and not indexed.
- `EV-004`: Public GitHub branch and commit metadata read; see repository link and SHA above.
- `EV-005`: CodeZero listed the separate clean public clone as indexed with 65 files.
- No screenshot or recording has been exported. See [Evidence Index](./Evidence-Index.md).
