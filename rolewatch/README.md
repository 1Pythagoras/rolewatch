# Rolewatch Nigeria

The scanner runs from .github/workflows/monitor.yml at 07:00 and 17:00 Africa/Lagos. Check Actions → Rolewatch → refresh for source coverage. Only rolewatch/public is published to Pages. If using private-repository Pages, enable Pages with GitHub Actions as source and set the Actions variable ROLEWATCH_PAGES to true. Run the workflow manually after enabling Pages. Never put a personal backup in this repository. Import it locally in the app.

For local checks run `python -m unittest -v` then `python monitor.py` in rolewatch/. To preview use `python -m http.server 8000 -d public` from that same directory.

## Using the board


Open Application assistant on a listing. Review the CV choice, gaps and fit rating. Edit the subject, application email and cover letter, then save. Attach your own CV when applying. Nothing is submitted automatically. The offline HTML is a separate snapshot and needs no GitHub account. Open it with a browser that runs local HTML and JavaScript. Some phone file previewers do not. If local storage is unavailable, download individual drafts.

Status and draft changes are device and browser specific. Use Download backup after editing. Import the newest backup before changing devices or clearing browser data. Import replaces existing local edits. Keep backups private. They are plain text, not encrypted. They do not contain the actual CV documents. Current public postings come from jobs.json.

## What runs in the cloud

GitHub Actions runs on push, on manual request and at 06:00 and 16:00 UTC (07:00 and 17:00 in Nigeria). GitHub can delay runs. Check the Actions tab and the last search time. Scheduled workflows can be disabled after inactivity. Public jobs are retained in repository history. The workflow requires write access to commit the public data and deploy Pages.

The scanner reads the ten index pages in monitor.py, follows up to twelve candidate links per page, and filters for early-career roles. It is not a whole-web search. Layout changes, downtime and blocked requests can prevent discovery. Check Search coverage. Some pages may have no matching links. Existing postings are not fully reverified every run. Dated jobs close after the deadline, older undated leads move to Outreach. Verify the source before applying.

New jobs use FastEmbed with BAAI/bge-small-en-v1.5 on the GitHub runner for semantic CV classification when available, otherwise keywords. Only job descriptions and generic track names go to the matching code. Future draft suggestions combine job details with your local evidence. They are templates and preliminary fit ratings, not new free-form ChatGPT generations or hiring probabilities. There are no paid AI keys. Review all outputs, especially experience, location, NYSC and deadlines.
