# Scenario Coverage Matrix

Coverage is calculated from observed Code0 assessment case outcomes as of 2026-12-10. `Executed` means a case completed with an observed result; a blocked case is reported separately and is not counted as executed.

| Workflow/category | Test Case IDs | Cases | Executed | Passed | Failed | Blocked | Not executed | Coverage observation |
|---|---|---:|---:|---:|---:|---:|---:|---|
| Installation and configuration | INST-01–INST-04 | 4 | 3 | 3 | 0 | 1 | 0 | Extension version, view activation, and workspace/index status observed; adding/indexing is awaiting approval. |
| Onboarding and authentication | ONB-01–ONB-03 | 3 | 0 | 0 | 0 | 0 | 3 | Authentication/onboarding outcome not recorded. |
| Repository understanding | REP-01–REP-04 | 4 | 0 | 0 | 0 | 0 | 4 | No repository prompts submitted; current workspace is unindexed. |
| File and function investigation | FILE-01–FILE-04 | 4 | 0 | 0 | 0 | 0 | 4 | No Code0 answers available for source verification. |
| Cross-file investigation | XFILE-01–XFILE-04 | 4 | 0 | 0 | 0 | 0 | 4 | Route/frontend/model traces not queried in Code0. |
| Dependency and relationship investigation | DEP-01–DEP-03 | 3 | 0 | 0 | 0 | 0 | 3 | Dependency prompts not submitted. |
| Follow-up and response consistency | FOLLOW-01–FOLLOW-03 | 3 | 0 | 0 | 0 | 0 | 3 | No initial answers to follow up or compare. |
| Error handling and recovery | ERR-01–ERR-03 | 3 | 0 | 0 | 0 | 0 | 3 | Unsupported/ambiguous prompts and recovery not tested. |
| Usability and reliability | UX-01–UX-02 | 2 | 0 | 0 | 0 | 0 | 2 | Response quality and repeatability not assessed. |
| **Total** | **All cases** | **30** | **3** | **3** | **0** | **1** | **26** | **Completed-case coverage: 3/30 = 10%. Repository Q&A coverage: 0%.** |

## Interpretation

- The three passes are setup/extension-state checks, not AI-response quality checks.
- One case is blocked on explicit authorization to upload/index a clean public-source copy.
- No case failed and no Code0 defect is confirmed; this reflects limited execution, not proof of defect-free behaviour.
- No Code0 AI-use examples or answer-verification results can be reported yet.
