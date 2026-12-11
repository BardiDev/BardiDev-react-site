# BardiDev

Bardi's bilingual portfolio for game development, technical art, level design, and environment art. Projects and categories have directly accessible pages. Use the editor to update projects, articles, downloads, about, contact, and support content without editing code.

[Read this page in Persian](README-FA.md) · [Owner's guide (Persian)](GUIDE-FA.md) · [Technical architecture (Persian)](ARCHITECTURE.md) · [Service deployment guide (Persian)](deploy/DEPLOY-FA.md)

## Run locally

Install Node.js 22 or newer, then run these commands from the project directory:

```sh
npm ci
npm test
npm run dev
```

Open the [public site](http://127.0.0.1:5173/) or the [local editor](http://127.0.0.1:5173/studio/) in a browser. Local mode supports previews and saves drafts in that browser. Publishing from the online editor requires the configured services.

## Upload to your GitHub account

1. If you have the ZIP archive, extract it first. The directory containing `package.json` is the project root. Install Git and Node.js on the target machine, sign in to the destination GitHub account, and create an **empty public repository**. Do not initialize it with a README, license, or `.gitignore`.
2. Copy the project source into a new directory. Include `.github/`, `.gitignore`, and `package-lock.json`. Do not copy `.git/`, `node_modules/`, `dist/`, or files containing secrets.
3. From the new directory, replace `ACCOUNT` and `REPO` and run the following commands. Review the files listed by `git status --short` before committing.

```sh
git init -b main
git add .
git status --short
git commit -m "Add BardiDev portfolio"
git remote add origin https://github.com/ACCOUNT/REPO.git
git push -u origin main
```

4. In the repository, open **Settings → Pages → Build and deployment** and set the source to **GitHub Actions**. In the **Actions** tab, open **Publish GitHub Pages**. If the first run started before Pages was enabled, run it again.
5. After a successful deployment, find the site URL in **Settings → Pages**. A project site usually uses `https://ACCOUNT.github.io/REPO/`. To use `https://BardiDev.ir/`, follow the domain, DNS, and HTTPS steps in the [deployment guide](deploy/DEPLOY-FA.md). Open a project URL directly and refresh it to verify routing.

[GitHub's guide to adding local source code](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github) · [Configure a GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Access the published editor

1. Create a private **GitHub App** in the destination account. Grant **Contents → Read & write**, install the App only on the portfolio repository, and set its callback URL to `https://studio.bardidev.ir/auth/callback`.
2. Create the Cloudflare Worker and D1 session database as described in the [service deployment guide](deploy/DEPLOY-FA.md#۲-ورود-و-انتشار-از-پنل). Configure the site URL and the numeric IDs for the administrator account and repository. Store the client secret and session key in Worker secrets.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions → Variables** and add `VITE_API_ORIGIN` with the Worker origin and no trailing slash. Run **Publish GitHub Pages** again.
4. Open the [BardiDev editor](https://studio.bardidev.ir/studio/), choose **Sign in with GitHub**, and select the authorized account. After editing, choose **Publish changes**. The editor creates a commit in the repository, and Actions builds the public site.

Set a public email address in **Site pages → Contact → Public email for the email button** so visitors can contact you through their email app. To receive messages through the private form, configure Cloudflare Email and Turnstile as described in the deployment guide.

## Logos, search, and downloads

Edit software, skills, programming languages, and social links in **Site settings → Tools and logos**. Open an item and choose **Upload logo** or **Replace logo** to change its image. In project, category, article, or download editors, choose tools from this shared catalog and fill in labels for enabled languages. For articles and downloads, **Filter topic** defines a selectable search category.

The **Tools** section includes three free ZIP templates and one external example link. To list a game, set its type to **Game**. Use its editor to add release information, platform requirements, and dated updates. The portfolio game card can point to that listing or to a project.

See the [content editing guide (Persian)](CONTENT-GUIDE-FA.md) for uploads, previews, and block ordering.

## Build for deployment

```sh
npm run build
```

The output is written to `dist/` and includes directly accessible pages, a 404 page, and a sitemap. GitHub Actions reads the domain and base path from the Pages settings. To test a subdirectory locally, configure `VITE_BASE_PATH` as shown in `.env.example`.

## Slow connections and older browsers

Public-page navigation, text, images, and links are included in the generated HTML. Sliders, filters, and video previews become interactive after JavaScript loads. Upload images through the editor to avoid external image-host dependencies; the bundled fonts and graphics are served with the site.

The Worker handles the editor and private contact form. The site uses the configured default language and saves each visitor’s language choice on their device. YouTube’s player loads only after a visitor clicks Play. The contact form loads Turnstile only when opened.

The public GitHub Pages domain should use **DNS only** rather than Cloudflare's proxy. A proxy may inject challenge or analytics scripts that the site's CSP intentionally blocks. Do not weaken the policy with `unsafe-inline` or `unsafe-eval`; see the [deployment guide](deploy/DEPLOY-FA.md) for verification. The editor's Worker remains on Cloudflare and uses a per-response CSP nonce for Cloudflare's injected JavaScript. Bot Fight Mode is disabled for this zone because its JavaScript detection cannot be bypassed per path; the Worker still enforces authentication, rate limits, and the managed WAF.
