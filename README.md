# rasterresearch.org

The website for Raster Research. It is a plain static site: HTML, one stylesheet, one script, and self-hosted fonts. There is no build step and nothing to install. It loads nothing from other servers and sets no cookies.

## What's in the folder

| Path | What it is |
|---|---|
| `index.html` | Home: hero, current work, method summary, seal demo, about, contact |
| `research.html` | The four lines of work, each with its stage and what it will produce |
| `method.html` | How we work: the life of a study and the rules behind it |
| `seals.html` | The seal ledger and an in-browser SHA-256 verifier |
| `404.html` | Shown by GitHub Pages for any missing page |
| `assets/site.css`, `assets/site.js` | Shared styles and scripts |
| `assets/favicon.svg` | The mark: five sampled staff lines with one unsampled cell |
| `assets/fonts/` | Cormorant Garamond, Libre Franklin, JetBrains Mono, Latin subsets (SIL Open Font License, see `LICENSE-fonts.txt`) |
| `CNAME` | Tells GitHub Pages to serve the site at `rasterresearch.org` |
| `.nojekyll` | Optional. Tells GitHub to serve files as they are. Hidden on macOS; skipping it does no harm |

## Before you publish: keep the byline separate from your personal accounts

Anything you push to GitHub is tied to the GitHub account that pushed it, and every commit records an author name and email.

1. **Use an account that matches the byline.** If your personal GitHub account shows your legal name, create a separate GitHub account for this work.
2. **Create a GitHub organization** (free) called `rasterresearch` or similar, and put the repository there. Members of an organization are private by default; keep yours private.
3. **Hide your email.** In GitHub, go to Settings → Emails and turn on both "Keep my email addresses private" and "Block command line pushes that expose my email".
4. **If you use git on your computer,** set the author for this repository only:
   ```
   git config user.name "Xssandra Aarohi"
   git config user.email "ID+USERNAME@users.noreply.github.com"
   ```
   GitHub shows your exact noreply address under Settings → Emails.
5. **Domain privacy.** Check that WHOIS privacy is turned on for rasterresearch.org at your registrar.

## Publish on GitHub Pages

1. In the organization, create a **public** repository named `rasterresearch.github.io` (use the organization's name before `.github.io`).
2. Open the repository and choose **Add file → Upload files**. Drag in the *contents* of this folder (the files and the `assets` folder), not the folder itself. Commit.
3. Go to the repository's **Settings → Pages**. Under "Build and deployment", choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save. After a minute or two the site is live at `https://rasterresearch.github.io`.

## Connect rasterresearch.org

Do these in order. Adding the domain to GitHub before you change DNS stops anyone else from claiming it.

1. **Verify the domain.** In the *organization's* Settings → Pages, choose **Add a domain** and enter `rasterresearch.org`. GitHub shows a TXT record. Add it at your registrar, wait a few minutes, then click **Verify**.
2. **Set the custom domain.** In the *repository's* Settings → Pages, enter `rasterresearch.org` under Custom domain and save. (The `CNAME` file already says this.)
3. **Add DNS records at your registrar:**

   | Type | Host | Value |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | AAAA | @ | 2606:50c0:8000::153 |
   | AAAA | @ | 2606:50c0:8001::153 |
   | AAAA | @ | 2606:50c0:8002::153 |
   | AAAA | @ | 2606:50c0:8003::153 |
   | CNAME | www | rasterresearch.github.io |

   Do not add a wildcard record (`*`). Remove any parking or forwarding records the registrar added by default.
4. **Wait, then turn on HTTPS.** DNS can take up to 24 hours. When the Pages settings show the domain as working, tick **Enforce HTTPS**.
5. If you ever turn the site off, remove these DNS records at the same time, so nobody else can serve a page on your domain.

These values come from GitHub's guide, "Managing a custom domain for your GitHub Pages site". Check it if anything looks different.

## Set up the contact address

The site lists `XssandraAarohi@proton.me` (About section on the home page, every footer, the corrections note on the Method page, and the stage-first view on Research). To use a different address later, search all `.html` files for `XssandraAarohi@proton.me` and replace it, in both the link text and the `mailto:` link.

## Add a seal

1. Write the study's predictions, thresholds and refutation conditions as one plain text or Markdown file. Do not edit it after this point.
2. Compute its fingerprint:
   - macOS: `shasum -a 256 prereg.md`
   - Linux: `sha256sum prereg.md`
   - Windows PowerShell: `Get-FileHash prereg.md` (prints capitals; that's fine)
3. Open `seals.html`, find the block near the bottom that starts `<script type="application/json" id="seals">`, and add an entry. Keep it valid JSON: commas between entries, double quotes everywhere.
   ```json
   [
     {"id":"S-001","title":"Fine-tuning side effects: P1 and P5","published":"2026-12-10",
      "sha256":"paste the 64 characters here","released_url":"","released_on":""}
   ]
   ```
4. Commit with a message like `Seal S-001`. The commit date is a second public timestamp.
5. Optionally, file the same fingerprint with OSF Registries.
6. When the study is done, publish the sealed file unchanged (for example in a `seals/` folder of this repository), then fill in `released_url` and `released_on`.

You can check your entry by opening `seals.html` and dropping the sealed file onto the verifier. It should say "Match".

## Editing

- Wording lives directly in the HTML files. Each page's own styles sit next to the section they style.
- Colours and type are set once at the top of `assets/site.css`.
- The stage dot beside each line of work is set by its class: `s1` planned, `s2` designed, `s3` ready to run, `s4` published.
- If you add analytics, embeds or fonts from another server, update the "This site" line in every footer, because it will no longer be true.
