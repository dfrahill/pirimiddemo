# AGENTS.md — quick reference for AI coding sessions

## What this is

Static marketing site for **pirimid.ai**, hosted on AWS S3 + CloudFront via CDK Blocks. Site source lives in `site/` (plain HTML/CSS/JS, no build step); infrastructure lives in `cdk-blocks/`. Full details: `README.md` (operations) and `DEPLOY.md` (original migration guide).

## Golden rules

- **Edit site files only under `site/`.** There is no build step.
- **Infrastructure changes** go in `cdk-blocks/index.cdk.ts` (domain config, CSP, Hosting presets) — then redeploy.
- **Never run `aws s3 sync`** — the Hosting construct owns asset upload and cache invalidation.
- **DNS is at Porkbun, outside this repo.** Never change DNS records without explicit owner approval.
- **`app.pirimid.ai` belongs to the `pirimid-platform` repository** — its CNAME and stack are off-limits here.
- **Keep the two ACM validation CNAMEs** (`_…pirimid.ai`) in Porkbun — the TLS certificate's auto-renewal depends on them.
- Adding an external CDN/font/domain? Update the CSP in `cdk-blocks/index.cdk.ts` or the browser will block it.

## Deploy commands

```powershell
aws login --profile aws-migrate --region us-east-1   # temporary session; re-login when expired
$env:AWS_PROFILE = 'aws-migrate'
$env:AWS_REGION  = 'us-east-1'
npx cdk deploy --all --require-approval never --progress events
```

## Facts

- Account `647523695239`, region `us-east-1`, stack `pirimiddemo-6cb192-prod`
- Distribution `d3is8ju6ti2nyh.cloudfront.net`; aliases `pirimid.ai` + `www.pirimid.ai` (www → apex 301)
- ACM certificate `5a335cdb-06c4-4966-b746-84a2ba3fc999` (us-east-1, DNS-validated)
- Monitoring: CloudWatch 5xx-rate alarm → SNS topic (dan@pirimid.ai)
- The `aws-migrate` profile is a **temporary root login session** — expect expiry between sessions

## Verify after any deploy

```powershell
curl.exe -s -o NUL -w '%{http_code}' https://pirimid.ai/            # expect 200
curl.exe -s -o NUL -w '%{http_code} %{redirect_url}' https://www.pirimid.ai/  # expect 301 -> https://pirimid.ai/
```

Then spot-check pages (`/pirimid_roi_calculator.html`, `/privacy.html`) and assets. Interactive JS behavior (ROI calculator) needs a manual browser check.
