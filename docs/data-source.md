# Phase 0 — Data source spike (UCLA Schedule of Classes)

Date: 2026-12-20. Read-only: 5 requests total, identifying User-Agent, no auth.

## Verdict
No clean JSON API, but the public SOC backend returns **server-rendered HTML fragments over a JSON-ish POST API** that carry live seat and waitlist counts. The poller must parse HTML, so `fetchSectionStatus()` stays behind an interface and the parser is isolated and fixture-tested.

## Endpoints (public, no login), base `https://sa.ucla.edu/ro/Public/SOC`
1. `POST /Results/GetCourseTitlesPage` (JSON body)
   - body: `{search_by:"subject", model:"<json string>", filterFlags:"<json string>", isFilter:false}`
   - model: `{subj_area_cd:"COM SCI", search_by:"subject", term_cd:"27W", ActiveEnrollmentFlag:"n", HasData:"True"}`
   - response: JSON `{PreEnrollValidationPartialViewData, ClassPartialViewData}`; the second field is HTML listing every course in the subject.
   - each course emits `AddToCourseData("COMSCI0031", {Term, SubjectAreaCode, CatalogNumber, IsRoot, SessionGroup, ClassNumber, SequenceNumber, Path, MultiListedClassFlag, Token})`. That object is the model for step 2.
2. `POST /Results/GetCourseSummary` (JSON body, **returns HTML**)
   - body: `{model:"<AddToCourseData object as string>", FilterFlags:"<json string>", IsMultiListedTitles:false}`
   - response: HTML with one row per section (lecture and discussion).

## Fields in the section HTML (row id = `<classId>_<COURSEPATH>`)
- `<classId>` e.g. `187093210` is the stable per-section id. This is the section key. The visible class number (`class_no= 001`) is the section number within the course.
- `...-status_data`: `Closed Class Full (240)` or `Open 168 of 180 Enrolled 12 Spots Left`
- `...-waitlist_data`: `Waitlist Full (20)` or `6 of 15 Taken`
- also `-instructor_data`, `-days_data`, `-time_data`, `-location_data`, `-units_data`.
- Observed 27W COM SCI 31: Lec 1 closed + waitlist full, Lec 2 open (12 spots), so both transition types are testable live.

## Implications for the design
- Poll one request per **course** (not per section), since a course summary returns all its sections. Group watched sections by course to cut load.
- Status strings need a tolerant parser (Closed / Open / Waitlist / Cancelled / Tentative). Fixtures go in `packages/backend/test/fixtures/`.
- Course list per term (step 1) is a daily job, not part of polling.
- Term code format: `27W` (lowercased in some requests). Verify `27S`/`27F` forms later.
- The request shape is undocumented and may change, so alarm on parse failures, not only HTTP errors.

## Terms and etiquette
- `robots.txt` returns 404 (no rules published). The terms-of-use page has not been reviewed yet; **read it before building the poller**.
- Poll politely: identifying User-Agent, one in-flight request, jittered 1-min cadence with backoff on 4xx/5xx, no polling of unwatched courses.
- Alerts only. Never automate enrollment.
