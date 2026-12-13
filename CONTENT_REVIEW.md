# Content review — please read before publishing

Sources used: `Profile.csv`, `Education.csv`, `Positions.csv`, `Projects.csv`, `Skills.csv`, `Certifications.csv`, `Volunteering.csv`, plus your public LinkedIn URL.
**Not opened or used:** messages, connections, invitations, phone numbers, email addresses, registration, job applications.

## Removed from the Stitch design (not in your LinkedIn data)
- **SmartAdmitAI, KnowledgePulse, GigScore**: no record of these. Add them to `projects.json` with real details if they exist.
- Fake email `hello@vaibhavzipare.dev`, generic LinkedIn/GitHub links.
- "Finance & Real Estate" interest, invented quotes, "B.E./CSE" degree label, "Software Engineering Internships" availability, and "Java · Kotlin" for Android Aid.
- The oscillator soundtrack.
- The Android Aid "Android app → web platform" story: nothing in LinkedIn says so. See below.

## Needs your decision / confirmation
1. **ConcretePOA vs "ConcretePOV".** The LinkedIn project title is "ConcretePOV" but the text says "ConcretePOA". I used **ConcretePOA**.
2. **Android Aid evolution.** Only "searchable database of Android errors and fixes" is documented. If it really became a web platform, fill `evolution` in `projects.json`.
3. **B.Tech branch** is not stated on LinkedIn, so none is shown.
4. **Diploma dates** are Jan 2021 – May 2025 (about 4.4 years). Confirm start date.
5. **Microsoft Azure "Trainee" (Jul–Aug 2024)** has no description. Confirm what it was; add a summary or reword.
6. **"ISP" at Internshala** is shown as written. If it means Internshala Student Partner, say so.
7. **Techfest campus ambassador, Internshala, SGI volunteer** have no descriptions. Add if you want them told properly.
8. **Mood Indigo "500+ students"** is your own LinkedIn claim, shown as such. Your referral code was deliberately not published.
9. **Vision Studio** is shown as ongoing (no end date) and as a custom clothing printing brand (from your About text).
10. **"Ignite"** (Wadhwani Foundation) is listed as "Ignite Full" on LinkedIn. I wrote "Ignite" and did not describe it.
11. **Certification credential IDs** are intentionally not published. Public links are included only for Google AI Essentials and Forage.
12. **First-person narration** (timeline, chapter copy, acts) is my drafting from the facts above. Read every line and edit anything that doesn't sound like you.

## Missing, so the related feature is hidden
- **Résumé PDF**: buttons hidden until supplied.
- **Public email, GitHub**: hidden. Contact currently = LinkedIn only.
- **Internship availability / collaboration statement**: not on LinkedIn. The closing chapter uses only your ConcretePOA feedback request. Say what you want here.
- **Project details not on LinkedIn**: contribution (BHUDHAN, Android Aid, Easy Event, AlgoVision), motivation, development journey, lessons learned, GitHub links, screenshots/demos, AlgoVision live URL, stack for Android Aid / Easy Event / AlgoVision. All are `null` and omitted.
- **Chapter 04 evidence:** your photos now support college presentations, the BHUDHAN pitch and the idea rounds. Hackathons, event management and leadership are still **not claimed**. Send details if they're real.
- **Side-facing portrait:** not supplied. The three-quarter portrait is used in Chapter 01, the front portrait in the opening and closing.
- **More photos:** the archive has 10. Photos for the other chapters (education, Vision Studio, Techfest, Mood Indigo, projects) would strengthen them.
- **Soundtrack / narration**: no audio supplied; controls hidden.
- **`SITE_URL`**: unknown, so canonical/OG absolute URLs and the sitemap are generated only when you set it.

## From your photo archive (please confirm)
1. **DIPEX 2025 (17 Feb 2025):** I wrote only that you were "at" the Idea Presentation Round, because the photo doesn't show your role. Did you present? Did you place?
2. **The Startup Sprint: Idea Battle (25 Feb 2025):** described as you pitching BHUDHAN, from your title and the slide in the photo. Add the result if there was one.
3. **"Group experience" (21 Sep 2024)** and **"Recognition photograph" (24 Mar 2025):** your file titles said "activity to confirm" and "award to confirm", so captions are neutral and nothing is claimed in the achievements list. Tell me what they were and I'll caption them properly.
4. **Technoverse:** shown as a "technical event" with no date or role. Tell me what you did there.
5. **Undated photos** (the classroom audience set and Technoverse) appear under "Undated". Add dates in `gallery.json` if you know them.
6. **Alt text** describes what is visible without naming anyone. Edit it if you want it to say "Vaibhav".
7. The photos include classmates and organisers. Make sure everyone in them is fine with being shown publicly.

## Portrait processing
Backgrounds were removed so the name can sit behind you. Only background pixels were made transparent; face, body, clothing and pose are untouched. Edges looked clean in my check; compare against your originals at full size.

## Projects now link to LinkedIn
The site shows only a short intro per project (summary, technologies, dates, status). **"View on LinkedIn" opens your LinkedIn projects page**, because the export has no per-project links. For a direct link, paste it into that project's `links.linkedin` in `projects.json`. The longer fields (problem, solution, contribution) stay in `projects.json` but are no longer displayed.
