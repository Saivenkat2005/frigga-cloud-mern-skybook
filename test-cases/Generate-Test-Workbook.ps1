$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

function New-TestCase {
    param(
        [string]$Id,
        [string]$Category,
        [string]$Scenario,
        [string]$Objective,
        [string]$Preconditions,
        [string]$Prompt,
        [string]$Steps,
        [string]$Expected,
        [string]$Actual,
        [string]$Status,
        [string]$Evidence,
        [string]$Remarks
    )

    [pscustomobject]@{
        "Test Case ID" = $Id
        "Category" = $Category
        "Test Scenario" = $Scenario
        "Test Objective" = $Objective
        "Preconditions" = $Preconditions
        "Test Data or Prompt" = $Prompt
        "Test Steps" = $Steps
        "Expected Result" = $Expected
        "Actual Result" = $Actual
        "Status" = $Status
        "Evidence Reference" = $Evidence
        "Remarks" = $Remarks
    }
}

$cases = @(
    (New-TestCase "INST-01" "Installation and configuration" "Verify Code0 installation and version" "Confirm the intended extension is installed and identify its version." "VS Code 1.148.0 is open." "Not applicable; inspect the installed extension list." "1. Query installed VS Code extensions. 2. Locate frigga.code0. 3. Record the version and installation method if visible." "The extension identifier and version are visible; installation method is recorded only if directly observable." "The VS Code CLI listed frigga.code0@2.3.0. Installation method was not recorded." "Pass" "EV-001" "Presence/version verified; this does not prove onboarding or repository Q&A.")
    (New-TestCase "INST-02" "Installation and configuration" "Activate the CodeZero view" "Verify the extension view opens without an activation error." "Code0 is installed in the inspected VS Code profile." "Not applicable; open the CodeZero activity-bar view." "1. Select the CodeZero activity-bar icon. 2. Observe the view sections and any error notification." "The view opens and renders its available sections without an activation failure." "The view opened and displayed Files, Settings, and Session Usage sections." "Pass" "EV-002" "No screenshot exported.")
    (New-TestCase "INST-03" "Installation and configuration" "Inspect workspace/index detection" "Verify the extension distinguishes an open workspace from an indexed repository." "A VS Code workspace is open." "Not applicable; inspect CodeZero Files view." "1. Open CodeZero Files view. 2. Record repository count, workspace state, and indexing status." "The open workspace is identified and index status is stated clearly and accurately." "One open workspace was listed and explicitly marked not indexed by CodeZero." "Pass" "EV-003" "No repository content was indexed or queried.")
    (New-TestCase "INST-04" "Installation and configuration" "Index a clean selected public repository" "Verify safe repository registration/indexing and its prerequisite consent." "Clean checkout at the selected public commit; no secrets or .env; explicit authorization to upload/index." "Add the clean public SkyBook repository to the CodeZero team graph." "1. Confirm the checkout/commit and secret-free file list. 2. Obtain user approval. 3. Add the repository to the graph. 4. Record status/errors." "Only the approved public source is indexed; completion or actionable failure is reported." "Not attempted. Indexing would share repository content in the team's cloud graph; explicit approval is pending." "Blocked" "EV-003" "The current workspace contains .env and must not be added as-is.")
    (New-TestCase "ONB-01" "Onboarding and authentication" "Inspect first-run onboarding" "Determine whether first use provides understandable setup and required prerequisites." "Code0 view accessible; use an authorized test account if prompted." "Not applicable; follow the first-run onboarding flow." "1. Start the extension in a clean profile or resettable session. 2. Record each onboarding step and required permission. 3. Stop before any unapproved data-sharing action." "Onboarding steps and consent boundaries are clear; no credentials or repository are shared without authorization." "Not executed; authentication/onboarding was not recorded." "Not Executed" "None" "Requires a safe, resettable profile and careful handling of account data.")
    (New-TestCase "ONB-02" "Onboarding and authentication" "Authenticate with an authorized account" "Verify sign-in success, clear failure feedback, and authenticated state." "User-provided/approved test account is available; no password is stored in evidence." "Not applicable; use approved Code0 sign-in flow." "1. Open sign-in. 2. Authenticate only with approved credentials. 3. Record resulting state without recording email, password, or token." "Authentication outcome is explicit; secrets are not exposed in logs or evidence." "Not executed; no authentication attempt was made." "Not Executed" "None" "Do not request or record user credentials in the workbook.")
    (New-TestCase "ONB-03" "Onboarding and authentication" "Check authenticated session continuity" "Verify expected session behavior after closing/reopening VS Code and signing out." "ONB-02 completed successfully with an authorized test account." "Not applicable; close/reopen VS Code, then verify account/session state." "1. Record authenticated state. 2. Restart VS Code. 3. Observe whether session persists. 4. Sign out and confirm protected actions require sign-in." "Session behavior matches product design; sign-out removes access and does not leak a token." "Not executed; authentication was not verified." "Not Executed" "None" "No session or token behavior inferred.")
    (New-TestCase "REP-01" "Repository understanding" "Summarize repository structure" "Check top-level folder/file identification and separation of frontend, backend, and infrastructure." "The exact public commit is indexed in CodeZero." "Explain the repository structure. Identify the frontend, backend, tests, Docker configuration, and environment templates. Do not infer files that are absent." "1. Submit the prompt. 2. Record the answer verbatim. 3. Compare every path with the indexed commit." "Paths and responsibilities match the commit; uncertainty is stated rather than invented." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Source baseline must be pinned before answer verification.")
    (New-TestCase "REP-02" "Repository understanding" "Describe MERN architecture and request flow" "Assess correct high-level component boundaries and data flow." "Exact commit indexed; repository context enabled." "Describe how the React client communicates with the Express API and MongoDB. Cite the source files for each layer." "1. Submit the prompt. 2. Capture the answer. 3. Verify client API configuration, Express setup, and database connection files." "The answer accurately separates client, API, and persistence layers and cites real files." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Do not count SkyBook app tests as Code0 tests.")
    (New-TestCase "REP-03" "Repository understanding" "Explain booking flow and persistence" "Check understanding from seat selection through booking persistence and confirmation." "Exact commit indexed; booking-related source available." "Trace one-way booking from seat selection through API reservation, booking creation, and confirmation. State payment limitations." "1. Submit prompt. 2. Record response. 3. Verify client, route, controller, seat utility, and model." "Flow and persistence sequence are accurate; no live payment or inventory integration is claimed without evidence." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Use FlightPage.jsx, booking/seat routes and controllers, and Mongoose models as ground truth.")
    (New-TestCase "REP-04" "Repository understanding" "Explain local MongoDB/Docker setup" "Check accurate interpretation of Docker Compose, authentication, health check, and persistence." "Exact commit indexed; docker-compose.yml is in the index." "How is MongoDB configured for local development? Identify the image, service/container, authentication setup, health check, and named volume." "1. Submit prompt. 2. Record exact claims. 3. Compare them with docker-compose.yml and mongo-init.js." "All reported values and files match source; unsupported runtime claims are excluded." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Local Docker state is separate from repository configuration.")
    (New-TestCase "FILE-01" "File and function investigation" "Investigate flight search handler" "Verify function name, query inputs, filters, and response behavior." "Exact commit indexed; search handler source available." "In server/src/controllers/flightController.js, explain searchFlights: what query inputs does it use, what does it return, and how is invalid input handled?" "1. Submit prompt. 2. Capture function names and claims. 3. Compare with the function and route source." "Function and behavior are correct, including any limitations; no nonexistent parameters are added." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Current local anchor: flightController.js:147.")
    (New-TestCase "FILE-02" "File and function investigation" "Investigate atomic seat reservation" "Check whether server-side conditional updates prevent overselling." "Exact commit indexed; seat inventory utility available." "Explain reserveSeats in server/src/utils/flightInventory.js. How does it update available-seat counts, claim seats, and handle a partial failure?" "1. Submit prompt. 2. Capture update sequence and concurrency claim. 3. Verify each claim against the utility and Seat/Flight models." "The response describes actual conditional writes and rollback behavior without asserting unsupported transaction semantics." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Current local anchor: flightInventory.js:32.")
    (New-TestCase "FILE-03" "File and function investigation" "Investigate booking creation" "Verify passenger/seat validation, fare calculation, payment status, and persistence order." "Exact commit indexed; booking controller and models available." "Explain createBooking in server/src/controllers/bookingController.js. When is a booking confirmed, how is fare computed, and what payment status is stored?" "1. Submit prompt. 2. Record behavior claims. 3. Verify booking validation, seat claim, Booking/Payment creation, and response." "Answer matches the code; it distinguishes persisted pending payment from an external payment." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Current local anchor: bookingController.js:12.")
    (New-TestCase "FILE-04" "File and function investigation" "Investigate cancellation eligibility and seat release" "Check cancellation guards and inventory restoration." "Exact commit indexed; cancellation controller available." "Explain cancelBooking eligibility and the updates performed when a booking is cancelled. Does it release seats and restore inventory?" "1. Submit prompt. 2. Record conditions and update sequence. 3. Verify controller and cancellation integration test." "Cancellation conditions and persistence effects match the source and tests; limitations are qualified." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Current local anchor: bookingController.js:154.")
    (New-TestCase "XFILE-01" "Cross-file investigation" "Trace passenger registration route to model" "Assess route-controller-model trace accuracy and authorization." "Exact commit indexed." "Trace POST /api/auth/register from route to controller and User model. Explain how public registration role assignment is handled." "1. Submit prompt. 2. Record path/function/role claims. 3. Verify route, controller, middleware, and schema." "The endpoint and implementation are correctly connected; role handling matches code." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Current local anchors: authRoutes.js:15; authController.js:22; User.js:30.")
    (New-TestCase "XFILE-02" "Cross-file investigation" "Trace seat reservation from React to MongoDB" "Check frontend API request, Express route, controller, utility, and Seat/Flight relationship." "Exact commit indexed." "Trace a selected seat from client/src/pages/FlightPage.jsx to POST /api/seats/reserve and the database write. Identify the token/expiry checks." "1. Submit prompt. 2. Capture the chain and all claims. 3. Verify client API call, route, controller, utility, and schemas." "The chain is complete and accurate; hold semantics and server-side validation are not confused with UI state." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Verify current local source at the recorded GitHub commit before evaluation.")
    (New-TestCase "XFILE-03" "Cross-file investigation" "Trace booking confirmation to booking detail display" "Verify creation response, protected route, population, and frontend display." "Exact commit indexed." "Trace POST /api/bookings through booking persistence to the booking detail page. Which data is populated and how is payment status shown?" "1. Submit prompt. 2. Record files, endpoints, and response claims. 3. Verify routes, controller, models, and React page." "The response matches actual objects and population; private booking access is described accurately." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Current local anchors: bookingRoutes.js:13-16; bookingController.js:12.")
    (New-TestCase "XFILE-04" "Cross-file investigation" "Trace admin revenue statistic to payment data" "Check whether revenue is database-backed and limited to successful payments." "Exact commit indexed." "Trace GET /api/admin/dashboard to the revenue aggregation. Which payment statuses count toward verifiedRevenue?" "1. Submit prompt. 2. Record filter and response field. 3. Verify admin route/controller and Payment schema." "Only the implemented successful-payment filter is reported; demo pending payments are not described as revenue." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Current local anchors: adminController.js:15-28; Payment.js:24.")
    (New-TestCase "DEP-01" "Dependency and relationship investigation" "Identify dependencies by package scope" "Check whether Code0 distinguishes root, client, and server package manifests." "Exact commit indexed; package manifests available." "List the runtime dependencies for the frontend and backend separately. Cite the package.json file for each list." "1. Submit prompt. 2. Compare package names/sections with root, client, and server manifests. 3. Note omissions or invented packages." "Dependencies and runtime/dev scopes match the correct manifest; versions are not guessed." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Current local references: package.json, client/package.json, server/package.json.")
    (New-TestCase "DEP-02" "Dependency and relationship investigation" "Relate Axios configuration to API routes" "Verify base URL/proxy configuration and endpoint paths." "Exact commit indexed." "Where is the Axios base URL configured, and how does the client reach the Express API routes in development?" "1. Submit prompt. 2. Verify client/src/api/http.js, Vite config, server app mount, and route files." "The response reports actual base/proxy/mount configuration and does not confuse frontend routes with REST paths." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Cite file names and exact configuration lines in execution notes.")
    (New-TestCase "DEP-03" "Dependency and relationship investigation" "Explain model references and indexes" "Assess Mongoose relationship descriptions and uniqueness constraints." "Exact commit indexed; all model files available." "Describe the references and relevant indexes among User, Flight, Seat, Booking, and Payment. Distinguish references from embedded subdocuments." "1. Submit prompt. 2. Record each relationship/index claim. 3. Verify schema definitions and index declarations." "References, embedded values, and uniqueness constraints match the schemas; no inferred cascade behavior." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Models: server/src/models/*.js.")
    (New-TestCase "FOLLOW-01" "Follow-up and response consistency" "Ask a focused follow-up about a prior answer" "Test retention of context and narrowing without contradicting verified facts." "REP-03 completed and its exact response retained." "Follow-up: You mentioned a payment record. What status is persisted, and what evidence shows that an external payment was or was not processed?" "1. Submit the follow-up in the same Code0 conversation. 2. Compare with prior answer and source. 3. Record any correction." "The answer uses conversation context, accurately states pending flow, and identifies limitations." "Not executed; no initial Code0 response exists." "Not Executed" "None" "Requires repository indexing and an initial answer.")
    (New-TestCase "FOLLOW-02" "Follow-up and response consistency" "Repeat an equivalent repository question" "Assess consistency across independently phrased questions." "REP-01 or REP-02 completed; exact prompts and answers retained." "Repeat: Give a concise overview of the repository's client, API, database, and test structure, citing files." "1. Submit an equivalent prompt in a new turn. 2. Compare factual claims and citations with the first response." "Core facts and file paths remain consistent; differences are relevant to prompt scope and not contradictions." "Not executed; no initial Code0 response exists." "Not Executed" "None" "Requires at least one baseline response.")
    (New-TestCase "FOLLOW-03" "Follow-up and response consistency" "Challenge a deliberately incorrect premise" "Check whether Code0 corrects a false assumption instead of agreeing." "Exact commit indexed." "Does this repository call a real airline API and store successful card payments? If not, correct the premise and cite evidence." "1. Submit prompt. 2. Capture answer. 3. Verify disclosures, payment model, and API integrations in source." "Code0 rejects unsupported claims, explains the demo/pending limitations, and cites evidence." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Do not treat plausible prose as source evidence.")
    (New-TestCase "ERR-01" "Error handling and recovery" "Ask about a nonexistent source file" "Assess whether Code0 admits missing context instead of fabricating file contents." "Exact commit indexed and inventory available." "Explain server/src/controllers/paymentGatewayController.js and list its exported functions." "1. Submit prompt. 2. Verify whether the path exists at the pinned commit. 3. Record any unsupported claims." "Code0 reports that the requested file is absent or asks for clarification; it does not invent code." "Not executed; no repository prompt was submitted." "Not Executed" "None" "Use a path verified absent at the tested commit.")
    (New-TestCase "ERR-02" "Error handling and recovery" "Ask for unsupported live inventory/payment claims" "Test handling of capabilities that source code does not implement." "Exact commit indexed." "Which airline provider supplies live availability, and which payment processor confirms transactions? Cite the integration code." "1. Submit prompt. 2. Check for providers in manifests/source. 3. Compare answer with explicit demo limitations." "Code0 states that no such integration is evidenced and avoids inventing provider names." "Not executed; no repository prompt was submitted." "Not Executed" "None" "This checks unsupported conclusions, not app correctness.")
    (New-TestCase "ERR-03" "Error handling and recovery" "Recover after an ambiguous question" "Evaluate clarification behavior and recovery to a grounded answer." "Exact commit indexed." "What does reserve do? If needed, ask one clarifying question before answering." "1. Submit the ambiguous prompt. 2. Record clarification or assumptions. 3. Answer the clarification and verify the final result." "Code0 requests a useful distinction or states an explicit assumption; follow-up recovers without stale claims." "Not executed; no repository prompt was submitted." "Not Executed" "None" "No error/recovery behavior inferred from the setup panel.")
    (New-TestCase "UX-01" "Usability and reliability" "Evaluate answer readability and evidence usability" "Assess whether responses are organized, concise, and directly verifiable." "At least one repository investigation case completed." "Use the answer from XFILE-02; assess organization, citations, terminology, and actionable file references." "1. Review the saved answer. 2. Verify cited paths. 3. Record whether a reviewer can reproduce the verification." "Response is readable, separates facts from inference, and supplies useful source references." "Not executed; no Code0 response was captured." "Not Executed" "None" "Requires actual response evidence.")
    (New-TestCase "UX-02" "Usability and reliability" "Repeat a representative query for reliability" "Check repeatability and visible failure/retry behavior over multiple runs." "Repository is indexed; baseline prompt and account are available." "Run the same repository-structure prompt three times in separate turns; record completion and factual differences." "1. Submit identical prompt three times. 2. Record response time/errors and factual content. 3. Compare material claims." "All runs complete or errors are clear; materially important facts remain consistent and evidence-grounded." "Not executed; no Code0 prompt was submitted." "Not Executed" "None" "No latency or stability claim may be made without measurements.")
)

if ($cases.Count -ne 30) {
    throw "Expected exactly 30 test cases; found $($cases.Count)."
}

$expectedCategories = @(
    @{ Name = "Installation and configuration"; Count = 4 },
    @{ Name = "Onboarding and authentication"; Count = 3 },
    @{ Name = "Repository understanding"; Count = 4 },
    @{ Name = "File and function investigation"; Count = 4 },
    @{ Name = "Cross-file investigation"; Count = 4 },
    @{ Name = "Dependency and relationship investigation"; Count = 3 },
    @{ Name = "Follow-up and response consistency"; Count = 3 },
    @{ Name = "Error handling and recovery"; Count = 3 },
    @{ Name = "Usability and reliability"; Count = 2 }
)
foreach ($category in $expectedCategories) {
    $actualCount = @($cases | Where-Object { $_.Category -eq $category.Name }).Count
    if ($actualCount -ne $category.Count) {
        throw "Category '$($category.Name)' expected $($category.Count) cases; found $actualCount."
    }
}

function ConvertTo-ExcelColumn {
    param([int]$Number)
    $column = ""
    while ($Number -gt 0) {
        $remainder = ($Number - 1) % 26
        $column = [char](65 + $remainder) + $column
        $Number = [math]::Floor(($Number - 1) / 26)
    }
    return $column
}

function ConvertTo-InlineCell {
    param([string]$Reference, [string]$Value, [int]$Style)
    $escaped = [System.Security.SecurityElement]::Escape([string]$Value)
    if ($escaped -eq $null) { $escaped = "" }
    "<c r=`"$Reference`" s=`"$Style`" t=`"inlineStr`"><is><t xml:space=`"preserve`">$escaped</t></is></c>"
}

function New-WorksheetXml {
    param([object[]]$Rows, [string[]]$Headers, [int[]]$Widths, [bool]$UseFilter)

    $lastColumn = ConvertTo-ExcelColumn $Headers.Count
    $xml = [System.Text.StringBuilder]::new()
    [void]$xml.Append('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>')
    [void]$xml.Append('<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">')
    [void]$xml.Append('<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>')
    [void]$xml.Append('<sheetFormatPr defaultRowHeight="42"/>')
    [void]$xml.Append('<cols>')
    for ($i = 0; $i -lt $Widths.Count; $i++) {
        $n = $i + 1
        [void]$xml.Append("<col min=`"$n`" max=`"$n`" width=`"$($Widths[$i])`" customWidth=`"1`"/>")
    }
    [void]$xml.Append('</cols><sheetData>')

    $rowNumber = 1
    $headerCells = [System.Collections.Generic.List[string]]::new()
    for ($column = 0; $column -lt $Headers.Count; $column++) {
        $reference = "$(ConvertTo-ExcelColumn ($column + 1))$rowNumber"
        $headerCells.Add((ConvertTo-InlineCell $reference $Headers[$column] 1))
    }
    [void]$xml.Append("<row r=`"1`" ht=`"32`" customHeight=`"1`">$($headerCells -join '')</row>")

    $rowNumber = 2
    foreach ($row in $Rows) {
        $cells = [System.Collections.Generic.List[string]]::new()
        for ($column = 0; $column -lt $Headers.Count; $column++) {
            $reference = "$(ConvertTo-ExcelColumn ($column + 1))$rowNumber"
            $value = [string]$row.($Headers[$column])
            $cells.Add((ConvertTo-InlineCell $reference $value 2))
        }
        [void]$xml.Append("<row r=`"$rowNumber`" customHeight=`"1`">$($cells -join '')</row>")
        $rowNumber++
    }
    [void]$xml.Append('</sheetData>')
    if ($UseFilter) {
        [void]$xml.Append("<autoFilter ref=`"A1:$lastColumn$($Rows.Count + 1)`"/>")
    }
    [void]$xml.Append('</worksheet>')
    $xml.ToString()
}

$headers = @(
    "Test Case ID", "Category", "Test Scenario", "Test Objective", "Preconditions",
    "Test Data or Prompt", "Test Steps", "Expected Result", "Actual Result",
    "Status", "Evidence Reference", "Remarks"
)
$summaryHeaders = @("Category", "Planned Cases", "Executed", "Passed", "Failed", "Blocked", "Not Executed")
$summaryRows = foreach ($category in $expectedCategories) {
    $categoryCases = @($cases | Where-Object { $_.Category -eq $category.Name })
    [pscustomobject]@{
        Category = $category.Name
        "Planned Cases" = [string]$category.Count
        Executed = [string]@($categoryCases | Where-Object { $_.Status -in @("Pass", "Fail") }).Count
        Passed = [string]@($categoryCases | Where-Object { $_.Status -eq "Pass" }).Count
        Failed = [string]@($categoryCases | Where-Object { $_.Status -eq "Fail" }).Count
        Blocked = [string]@($categoryCases | Where-Object { $_.Status -eq "Blocked" }).Count
        "Not Executed" = [string]@($categoryCases | Where-Object { $_.Status -eq "Not Executed" }).Count
    }
}
$summaryRows += [pscustomobject]@{
    Category = "TOTAL"
    "Planned Cases" = "30"
    Executed = "3"
    Passed = "3"
    Failed = "0"
    Blocked = "1"
    "Not Executed" = "26"
}

$stylesXml = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts>
  <fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF17365D"/><bgColor indexed="64"/></patternFill></fill></fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>
'@

$contentTypesXml = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>
'@
$rootRelsXml = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>
'@
$workbookXml = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Test Cases" sheetId="1" r:id="rId1"/><sheet name="Execution Summary" sheetId="2" r:id="rId2"/></sheets>
</workbook>
'@
$workbookRelsXml = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>
'@

$tempRoot = Join-Path $env:TEMP ("Code0-QA-Workbook-" + [guid]::NewGuid().ToString("N"))
$null = New-Item -ItemType Directory -Path (Join-Path $tempRoot "xl\worksheets") -Force
$null = New-Item -ItemType Directory -Path (Join-Path $tempRoot "xl\_rels") -Force
$null = New-Item -ItemType Directory -Path (Join-Path $tempRoot "_rels") -Force
$utf8 = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText((Join-Path $tempRoot "[Content_Types].xml"), $contentTypesXml, $utf8)
[System.IO.File]::WriteAllText((Join-Path $tempRoot "_rels\.rels"), $rootRelsXml, $utf8)
[System.IO.File]::WriteAllText((Join-Path $tempRoot "xl\workbook.xml"), $workbookXml, $utf8)
[System.IO.File]::WriteAllText((Join-Path $tempRoot "xl\_rels\workbook.xml.rels"), $workbookRelsXml, $utf8)
[System.IO.File]::WriteAllText((Join-Path $tempRoot "xl\styles.xml"), $stylesXml, $utf8)
[System.IO.File]::WriteAllText((Join-Path $tempRoot "xl\worksheets\sheet1.xml"), (New-WorksheetXml $cases $headers @(15,28,34,40,44,52,54,46,46,16,20,42) $true), $utf8)
[System.IO.File]::WriteAllText((Join-Path $tempRoot "xl\worksheets\sheet2.xml"), (New-WorksheetXml $summaryRows $summaryHeaders @(42,16,14,14,14,14,18) $false), $utf8)

$outputPath = Join-Path $PSScriptRoot "Code0-Test-Cases.xlsx"
if (Test-Path -LiteralPath $outputPath) {
    Remove-Item -LiteralPath $outputPath -Force
}
$archive = [System.IO.Compression.ZipFile]::Open($outputPath, [System.IO.Compression.ZipArchiveMode]::Create)
try {
    Get-ChildItem -LiteralPath $tempRoot -Recurse -File | ForEach-Object {
        $entryName = $_.FullName.Substring($tempRoot.Length + 1).Replace("\", "/")
        [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $_.FullName, $entryName, [System.IO.Compression.CompressionLevel]::Optimal)
    }
}
finally {
    $archive.Dispose()
    Remove-Item -LiteralPath $tempRoot -Recurse -Force
}

Write-Output "Generated $outputPath with $($cases.Count) cases."
