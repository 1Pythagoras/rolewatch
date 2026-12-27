# Rolewatch 2.0
[Browse the free Nigerian job board](https://1pythagoras.github.io/rolewatch/)

Search employers, titles and common skills across 49 career categories and filter by state or the FCT. Browse without signing in. Save jobs, follow companies, track applications and build editable email and letter drafts from a local profile. Nothing is sent to employers. The site has no subscription or account database.

## Personal information
Use My profile to save your background and preferences in the current browser or import your existing Rolewatch personal JSON. Back up your data before switching devices or clearing browser storage. Import replaces your existing local activity. Keep backup files private. Do not add personal documents or credentials to this repository. Your data stays on the device unless you choose to share it.

## Sources and limitations
The GitHub Actions workflow scans the latest listing pages for 49 MyJobMag categories, 36 states and the FCT, the Jobberman Nigeria jobs index and selected engineering employers at 06:00 and 16:00 UTC daily. GitHub may delay runs. Check Sources for per-page coverage. Listings link to their source. They are leads, not verified offers. Jobberman dates are estimates. Levels, arrangements and job types are inferred from text and omitted when unclear. Index results normally age out after 30 days. Outreach groups named employers from listings and enquiry leads. Check each source for availability. Employers can change or close vacancies at any time.

The general assistant compares stated preferences and skills with available metadata and composes starter drafts from user-provided evidence. Its score is not a hiring probability. Imported assessments are retained. A separate optional classifier matches engineering listings to legacy CV tracks. No API key or LLM is required. Review requirements and wording before applying.

## Development
Run from rolewatch/ with Python 3.11. Run python build_readers.py to bundle the pinned PDF and DOCX readers, then python -m unittest -v, then python monitor.py. Serve the application with python -m http.server 8000 -d public and browse to http://localhost:8000. The workflow checks the source and renders the updated board in headless Chrome before publishing rolewatch/public.

## CV matching and Outreach
Choose Upload CV or My profile to extract suggestions locally from a text PDF (first 12 pages), DOCX, TXT or pasted text. Review inferred details before saving. The rule-based reader can miss fields or guess incorrectly. Only saved profile details are used in scoring, alongside listing metadata. My matches shows roles scoring at least 5/10. Use the profession and location filters for strict limits. No file is uploaded to GitHub.

Outreach filters listings before grouping by employer. Explore related roles, check contact options, follow employers or prepare an editable enquiry. No messages are sent automatically.
