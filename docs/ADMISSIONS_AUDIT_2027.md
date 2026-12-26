# 2027/28 admissions audit

Status: in progress, last updated 2026-12-26. This is not certification of the catalogue or calculator.

## Source coverage

The JUPAS catalogue contains 432 records, of which 59 are marked SSSDP. The file `client/src/data/verified_programme_facts.json` records individually reviewed JUPAS programme-page requirements and tuition with programme-specific links and review dates. On 26 December it contains 48 of those records, covering SFU (6), Tung Wah College (8), VTC-THEi (11), HKMU (22), and HKSYU (1). Verify source freshness, institution pages and change notices before publication. The facts cover the displayed general entrance requirements and first-year fees only, not full verification of programme-specific conditions, scoring, offer chances, fee eligibility or all admissions pathways. 

The E-APP file has 448 entries, 262 with no fee field and 261 with no requirement field. The initial scan found 12 with no direct URL; three have since received institution links. The previous converter truncated 34 requirement, 42 fee and 10 conditional-offer fields. It now preserves full source text, restoring content in 72 records; this does not independently verify those source records. These counts reflect the checked data file; absence of a structured field is not proof that an institution has no requirement. The dataset records 2026-12-09 as its source-check date. Review against current E-APP, Concourse and institution pages.

On 26 December, the current JUPAS programme-code sets for all nine participating institutions matched Fishway's 373 non-SSSDP records: [CityU](https://www.jupas.edu.hk/en/programme/cityuhk/), [HKBU](https://www.jupas.edu.hk/en/programme/hkbu/), [PolyU](https://www.jupas.edu.hk/en/programme/polyu/), [CUHK](https://www.jupas.edu.hk/en/programme/cuhk/), [HKUST](https://www.jupas.edu.hk/en/programme/hkust/), [HKU](https://www.jupas.edu.hk/en/programme/hku/), [Lingnan](https://www.jupas.edu.hk/en/programme/lingnanu/), [EdUHK](https://www.jupas.edu.hk/en/programme/eduhk/) and [HKMU](https://www.jupas.edu.hk/en/programme/hkmu/). This compares codes only, not names, requirements, scoring, historical figures or dates. On those lists, 28 non-SSSDP programmes were marked Updated; their codes are saved in `client/src/data/jupas_official_updates.json`, and the app flags them for review. An Updated marker does not identify which field changed. Recheck after official changes.

The 26 December comparison of the official [JUPAS SSSDP list](https://www.jupas.edu.hk/en/programme/sssdp/) identified two omissions, JSSU75 and JSSY03, now added to the source catalogue and generated output. JSSY03 is a newly subsidised place, not necessarily a new degree. Check the remaining JUPAS institution lists separately.

## Selected application dates and submission checks

- [E-APP key dates](https://www.eapp.gov.hk/en/about/key-dates/): main round 3 December 2026 10:00 to 18 May 2027 23:59; second round 21 May 2027 10:00 to 6 July 2027 23:59.
- [JUPAS post-results modification](https://www.jupas.edu.hk/en/page/detail/553/): 14 July 2027 15:00 to 16 July 2027 15:00, once free. Draft choices are not submitted automatically; students must confirm.
- [JUPAS main-round offer](https://www.jupas.edu.hk/en/application-procedures/post-hkdse-exam-results-announcement/main-round-offer/): results 4 August 2027 09:00; acceptance fee deadline 5 August 2027 17:00. Check the official page for updates and exceptions.

## High-priority findings

- Generic best-five SSSDP formulas do not establish programme-specific scoring. Draft suppresses SSSDP calculated scores until each formula is verified. Programme facts are informational only.
- The published 2027 general entrance requirements for [HKMU](https://www.jupas.edu.hk/en/programmes-offered/hkmu/), [Lingnan](https://www.jupas.edu.hk/en/programmes-offered/lingnanu/) and [EdUHK](https://www.jupas.edu.hk/en/programmes-offered/eduhk/) are 332A22. Several reviewed SSSDP programmes use 332A2. Some impose higher or specific subject requirements. Alternative qualifications and flexible admissions require individual review.
- JUPAS lists Mathematics Level 3 for [Lingnan Data Science JS7225](https://www.jupas.edu.hk/en/programme/lingnanu/JS7225/) and English Level 4 for [HKU JS6298](https://www.jupas.edu.hk/en/programme/hku/JS6298/). The draft enforces these for 2027, with automated tests. These two targeted checks are additional to existing data, not a full verification of programme requirements.
- Other Languages and Applied Learning calculations are disabled in the draft pending programme-specific verification. Repeat-candidate scores are withheld until the relevant sittings and programme rules are supported. HKU does not have a verified universal 10% retake deduction; verify each programme. Grades not entered and citizenship marked unconfirmed are not evidence of failure. CUHK confirms its three-most-recent-sittings rule and programme-specific adjustments for 2027 at https://admission.cuhk.edu.hk/application/jupas/faq/.
- E-APP fees and application conditions vary, source details may be missing or outdated, and a Fishway list does not submit an application. HKMU Higher Diploma in Nursing Studies (Mental Health Care), SD23, is a [direct application to HKMU](https://admissions.hkmu.edu.hk/sd-nhs/) rather than a LiPACE programme; its route and source are recorded. The converter matches SSSDP sub-degree programmes partly by title containment: SD03 and SD06 are matched to a single named stream while the official government quota covers a multi-stream programme. The UI marks quota matching as provisional. Confirm programme, accreditation, matched stream and combined quota against the [government SSSDP list](https://www.cspe.edu.hk/en/sssdp/participating-institutions/) and institution before assigning claims.
- Historical reference scores, score years, scoring formula and admission likelihood are separate facts. Verify them independently for every programme.

## Follow-up

1. Complete institution-by-institution programme coverage, including official programme changes, entry requirements, admission routes, fees, additional charges and subsidy eligibility.
2. Build a per-programme verification model for formulas, alternative qualifications, citizenship, retakes, interviews and historical score comparability; enable score results only for supported cases.
3. Compare E-APP entries and missing fields with current official E-APP and institution sources; preserve the full text or clearly label missing information.
4. Review deadline and pathway guidance and perform real mobile and desktop preview checks. Automated build and tests alone do not verify admissions facts.
5. Refresh `jupas_official_updates.json` from the current-cycle official lists and update its cycle and check date; old update labels are suppressed outside their cycle. Review verified facts at each annual data update; the overlay is hand-maintained and is not generated by `pnpm data:update`. The UI suppresses it when the admissions cycle is not 2027. Update or remove stale entries, and do not carry 2027/28 claims into a later cycle.

## Further core-subject and calculation review (26 December 2026)

- Checked the Chinese, English and compulsory Mathematics minima against the programme-specific tables for 372 of 373 non-SSSDP programmes. This check does not verify electives, full eligibility, scoring formulas or alternative routes. Two discrepancies were already addressed in the engine (JS6298 and JS7225); corrected outdated core data for [JS1202](https://www.jupas.edu.hk/en/programme/cityuhk/JS1202/) and [JS4725](https://www.jupas.edu.hk/en/programme/cuhk/JS4725/). JS1202 has a conditional second-elective rule that the checker cannot represent: it returns a request to check official requirements.
- The remaining programme, [JS8507](https://www.jupas.edu.hk/en/programme/eduhk/JS8507/), is a higher diploma with a different entrance-requirement structure. The degree checker does not evaluate it; users are directed to EdUHK. Applied Learning, other language, citizenship and past Liberal Studies options require individual review.
- Fixed scoring-slot searches to reject incomplete selections and capped-weight selection to prioritise the greatest incremental gain. Regression tests cover these algorithmic cases; they do not certify every programme formula.
