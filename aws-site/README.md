# Portfolio deployment on AWS

This is a separate hosting option for the React portfolio. It leaves the existing Netlify site, DNS and Kubernetes configuration untouched. The CloudFront address serves public content, including the contact information in Resume.pdf. Keep the bucket private.

## Current status

The existing manual setup has a private S3 bucket and a deployed Lambda function. Automatic S3 event delivery to CloudWatch is still unverified. The Terraform configuration is a separate implementation that has not been applied. It creates a new bucket and Lambda function. Do not apply it to manage the existing resources without planning a migration or import. Wait for CloudFront account verification before provisioning.

The manually deployed console function uses the code in [lambda_function.py](lambda_function.py). Terraform packages [audit.py](audit.py), which also records the S3 sequence number.

## Design

Visitors use HTTPS through CloudFront. Origin Access Control signs requests to the regional S3 REST endpoint. The bucket grants only this distribution permission to read objects anonymously through CloudFront. Uploading index.html triggers a Python Lambda through an S3 notification. Its IAM role can write to its own log group only. Events include the object ETag and size. CloudWatch retains the logs for seven days. An event confirms an upload, while the release script checks the actual visitor experience.

## Windows setup

Use the portfolio repository root in PowerShell. Keep the aws-site folder and Terraform state in the same place between deployments. Use Node 22.17 or later in the 22.x series, AWS CLI v2, Python 3 for local tests, and Terraform 1.7 or later in the 1.x series. See [Terraform installation](https://developer.hashicorp.com/terraform/install). Use an authorised AWS profile. Do not paste secrets into files or chat. If you use a named profile, set $env:AWS_PROFILE to its name first.

The default region is Mumbai. The operator must be allowed to manage S3, CloudFront, Lambda, the log group, S3 notifications and a dedicated IAM role including PassRole. Review permissions with your account owner if the plan is denied. Check your AWS budget before applying. Storage, requests, transfer, functions and logs can incur charges. Budget alerts do not stop spending.

### 1. Check and plan

Run one line at a time. Stop on any error. Confirm the account locally. No cloud resources are created in this step.

```powershell
aws sts get-caller-identity
terraform version
npm ci
node aws-site/release.mjs build
terraform -chdir=aws-site init
terraform -chdir=aws-site validate
terraform -chdir=aws-site plan -out=site.tfplan
```

On a new setup, expect only additions. Investigate unexpected edits or deletions. Local state, saved plans, generated archives and build files are ignored by Git. Keep state private and backed up. The root .dockerignore excludes aws-site from Docker image builds.

### 2. Create and publish

Only after you review the plan and accept the costs, run the following. Applying the saved plan starts provisioning immediately. Wait for CloudFront to finish before publishing. If interrupted, retain state and plan again.

```powershell
terraform -chdir=aws-site apply site.tfplan
node aws-site/release.mjs publish
```

The script builds from the current checkout, uploads hashed assets and the PDF before index.html, and prints the HTTPS address. It excludes Netlify redirects, source files and infrastructure files. Older assets are retained for cached pages and may incur storage charges. For later content updates rerun publish. To roll back, restore the previous source and PDF from Git, rebuild and publish again.

### 3. Collect evidence

The release script compares the downloaded files with the local build, checks the redirect and anonymous S3 denial, and looks for an index ETag in CloudWatch from the past hour. A delayed log may need a retry. An identical older upload can share an ETag, so compare the log time with the deployment time. Some networks block the HTTP redirect test.

```powershell
node aws-site/release.mjs verify
Get-Content aws-site/evidence.json
```

Review the generated report before committing. It contains the public URL, timestamps, response codes and hashes. Keep account numbers, credentials, IAM ARNs, state and raw logs private. Add the public link and a redacted screenshot to the repository after verification. The GitHub workflow validates code only and does not publish. Claim a live deployment only after the checks pass.

### Cleanup

First confirm that the state points to this dedicated portfolio bucket. List objects and review the dry run. This assumes bucket versioning remains disabled.

```powershell
$site = terraform -chdir=aws-site output -json site | ConvertFrom-Json
$site.bucket
aws s3 ls "s3://$($site.bucket)/" --recursive --region $site.region
aws s3 rm "s3://$($site.bucket)/" --recursive --region $site.region --dryrun
```

Only if you intend to permanently remove all files from this specific bucket, empty it in the S3 console. Then run `terraform -chdir=aws-site destroy` and inspect the resources before confirming. This removes the distribution and the log group as well. If cleanup fails, keep the state and retry after resources finish detaching. Check the AWS console for remaining resources.
