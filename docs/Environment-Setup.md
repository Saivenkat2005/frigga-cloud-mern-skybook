# Environment and Setup Report

**Assessment date:** 2026-12-10
**Product under test:** Code0 VS Code extension (`frigga.code0`; display name shown in VS Code: CodeZero)
**Test repository:** SkyBook, a public sample repository; not the product under test.

## Environment inventory

| Item | Recorded value |
|---|---|
| Operating system | Microsoft Windows 11 Home Single Language, version 10.0.26200, build 26200 |
| Visual Studio Code | 1.148.0, x64; commit `661626d0e72f97806550790a98fb87116c9db825` |
| Code0 extension | `frigga.code0` version `2.3.0`, returned by the VS Code extension list |
| Installation method | Not recorded. The extension is installed in the inspected VS Code profile. |
| Activation | CodeZero activity-bar view was opened successfully. |
| Onboarding/authentication outcome | Not recorded. No authentication workflow was submitted or verified. |
| Selected public repository | `https://github.com/Saivenkat2005/frigga-cloud-mern-skybook` |
| Public repository branch | `main` |
| Public repository commit observed | `78aa76e0db78ccc8f073788d283dc585f2ef022e` |
| GitHub observation date | 2026-12-10 |
| Local VS Code workspace | Not recorded in this published report. |
| Local Git metadata | The inspected project directory was not a checkout of the selected public GitHub commit; no local remote or commit SHA was recorded and the project files appeared untracked. |
| CodeZero repository/index state | One open workspace is listed; the open folder is reported as “not indexed by CodeZero.” The view says indexing is needed for chat to answer about the repository. |
| Network/service conditions | Public GitHub repository metadata and README were retrievable through GitHub tooling. CodeZero service connectivity was not independently tested; no CodeZero prompt was submitted. |
| Other environment details | Not recorded. |

## Data handling

The local workspace contains a `.env` file. Its contents were not inspected for this assessment. Do not upload or index the current workspace as-is. Any future Code0 indexing test must use a clean copy of the specified public repository and explicitly exclude `.env`, credentials, private tokens, personal information, and generated local data. Approval is required before adding a repository to the CodeZero team graph because that action changes cloud access and indexes repository content.

## Setup outcome

The extension's presence and view activation were verified. Repository-aware testing is **blocked pending authorization to index a clean public-repository copy**. Authentication, onboarding, and CodeZero AI responses remain unverified. These are not treated as defects.

## Evidence

- `EV-001`: VS Code CLI extension listing returned `frigga.code0@2.3.0`.
- `EV-002`: CodeZero activity-bar view opened in the selected VS Code window.
- `EV-003`: CodeZero Files view reported one open workspace and “not indexed by CodeZero”; it offered adding a repository to the team's graph for indexing.
- `EV-004`: Public GitHub branch and commit metadata read; see repository link and SHA above.
- No screenshot or recording has been exported. See [Evidence Index](./Evidence-Index.md).
