# Get Money Reset Vercel launch guide

Start with a Vercel preview. Keep the current website serving your domain until the preview signup works end to end.

## 1. Put the source in Git

Extract the ZIP. Use the contents of Vercel_Source as the root of a private Git repository. Include assets, content, api, build.mjs, package.json, vercel.json and .env.example. Preview is an offline copy. Keep private API keys out of Git. If you already have a connected Vercel project, update that project's repository on a preview branch.

## 2. Create or open the Vercel project

For a new project, choose Add New → Project in Vercel, connect your Git provider, and import the repository. The supplied vercel.json sets npm run build and the dist output directory. If you placed the code inside a subfolder, select that folder as the Root Directory. Use a Vercel plan eligible for your commercial use. For an existing project, push the preview branch and open its deployment from the Deployments tab.

## 3. Configure and test Mailchimp in Preview

In Vercel Project Settings → Environment Variables, add the following to the Preview environment. See MAILCHIMP-SETUP.md for the delivery email and audience setup.

| Variable | Preview value |
| --- | --- |
| MAILCHIMP_API_KEY | Marketing API key, stored as sensitive |
| MAILCHIMP_AUDIENCE_ID | ID of the intended Get Money Reset audience |
| SIGNUP_ORIGIN | Exact stable preview origin, including https:// and with no path or trailing slash |
| ENABLE_EMAIL_SIGNUP | true when ready to test |
| PUBLIC_INDEXING | false |

Use a stable branch URL if redeploying changes the deployment-specific URL. Redeploy after saving variables. On /go/25-day-checklist/, submit a fresh owner-controlled email. Verify the contact is pending with the checklist tag, then confirm and open the separate delivery email. Check that the link opens the approved checklist version. Verify the privacy link, inbox and retry pages, and the old /resources/ redirect. Try signup once on mobile. Keep public campaigns on hold until the full path works.

## 4. Connect the production domain

In Vercel Project Settings → Domains, add www.getmoneyreset.com and configure getmoneyreset.com to redirect to it. Apply the exact DNS records Vercel shows in Namecheap. Record your existing DNS settings first and preserve mail records and unrelated subdomains. The production signup origin should match the hostname users reach after any redirect.

Add the Mailchimp variables to the Production environment and set SIGNUP_ORIGIN to https://www.getmoneyreset.com, without a trailing slash. Set ENABLE_EMAIL_SIGNUP=true when the reviewed privacy notice and delivery flow are ready. Production indexes public pages by default when PUBLIC_INDEXING is unset. Set PUBLIC_INDEXING=false to hold indexing. Preview deployments stay noindex. Deploy the tested revision to production. Repeat the full signup test on the actual domain before sending traffic.

Use https://www.getmoneyreset.com/go/25-day-checklist/ for the first funnel. Future offers can use /go/{offer-slug}/. For campaign links, add the applicable UTM parameters to the same funnel URL.

## References

- Vercel Git deployments: https://vercel.com/docs/git
- Vercel environment variables: https://vercel.com/docs/environment-variables/managing-environment-variables
- Vercel custom domains: https://vercel.com/docs/domains/working-with-domains/add-a-domain

## Web Analytics

Enable Web Analytics in the Vercel project’s Analytics tab and deploy the updated source. The build loads the vanilla Web Analytics SDK on production pages. If the dashboard’s Other framework instructions show a custom script path, set `VERCEL_ANALYTICS_SCRIPT` in Production to that relative path with a leading slash, then redeploy. Otherwise the SDK uses `/_vercel/insights/script.js`.

Open a production page and confirm the analytics script loads and the page view appears in Analytics. Preview builds do not load analytics.
