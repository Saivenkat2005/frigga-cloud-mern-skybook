# Scenario Coverage Matrix

Coverage is calculated from the 30-case suite in [Code0-QA-Test-Cases.md](./Code0-QA-Test-Cases.md), using observed outcomes as of 2026-12-10. The Excel workbook is an earlier draft with a different case distribution; do not use it to calculate current coverage.

| Workflow/category | Test case IDs | Cases | Executed | Passed | Failed | Blocked | Not run | Coverage observation |
|---|---|---:|---:|---:|---:|---:|---:|---|
| Installation and onboarding | INST-01–INST-04 | 4 | 4 | 4 | 0 | 0 | 0 | Extension version, view activation, workspace/index state, and clean-clone indexing observed. Authentication/onboarding is not established by these setup checks. |
| Repository exploration | REP-01–REP-05 | 5 | 0 | 0 | 0 | 0 | 5 | No repository Q&A prompts submitted. |
| File and function investigation | FILE-01–FILE-04 | 4 | 0 | 0 | 0 | 0 | 4 | No Code0 answers available for source verification. |
| Cross-file investigation | XFILE-01–XFILE-05 | 5 | 0 | 0 | 0 | 0 | 5 | No route/frontend/model traces queried in Code0. |
| Dependency analysis | DEP-01–DEP-03 | 3 | 0 | 0 | 0 | 0 | 3 | Dependency prompts not submitted. |
| Follow-up and repeated questions | FOLLOW-01–FOLLOW-03 | 3 | 0 | 0 | 0 | 0 | 3 | No initial answers to follow up or compare. |
| Accuracy and consistency | ACC-01–ACC-03 | 3 | 0 | 0 | 0 | 0 | 3 | No Code0 answers collected or independently checked. |
| Error handling and recovery | ERR-01–ERR-03 | 3 | 0 | 0 | 0 | 0 | 3 | Unsupported, ambiguous, and recovery prompts not tested. |
| **Total** | **All cases** | **30** | **4** | **4** | **0** | **0** | **26** | **Completed-case coverage: 4/30 = 13.3%. Repository Q&A coverage: 0%.** |

## Interpretation

- All four completed cases are setup/index-state checks, not AI-response quality checks.
- The clean public clone is indexed; the original workspace remains unindexed and was not shared.
- No case failed and no Code0 defect is confirmed. This reflects limited execution, not proof of defect-free behaviour.
- No genuine Code0 AI-use example or answer-verification result is available yet.
