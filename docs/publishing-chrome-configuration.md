# Publishing to the Chrome Web Store: configuration

How uploads to the Chrome Web Store are set up. For how to publish, see [publishing.md](publishing.md).

## Overview

| | |
| --- | --- |
| **Destination** | Chrome Web Store, item [Climbing Size Matters](https://chromewebstore.google.com/detail/climbing-size-matters/igeaonjjikppbfcchekinmlhfehfcepp) (`igeaonjjikppbfcchekinmlhfehfcepp`) |
| **Publisher** | Climbing Size Matters group publisher (`15d04cac-676d-48b9-a97d-9d57e9a55cbf`), synced to the [`climbing-size-matters` Google Group](https://groups.google.com/g/climbing-size-matters). [Dashboard](https://chrome.google.com/webstore/devconsole/15d04cac-676d-48b9-a97d-9d57e9a55cbf/igeaonjjikppbfcchekinmlhfehfcepp/edit/status) |
| **Actor** | GCP service account `github-actions@climbing-size-matters.iam.gserviceaccount.com` |
| **GCP project** | [`climbing-size-matters`](https://console.cloud.google.com/home/dashboard?project=climbing-size-matters) |
| **Service account JSON** | GitHub Actions secret `CHROME_SERVICE_ACCOUNT_JSON` (`gh secret list` shows it exists; secret values can't be read back) |
| **Upload tool** | `wxt submit`, using Chrome Web Store API v2 |

## How the pieces connect

1. **GCP project:** `climbing-size-matters` has the [Chrome Web Store API](https://console.cloud.google.com/apis/api/chromewebstore.googleapis.com/metrics?project=climbing-size-matters) enabled.
2. **Service account:** [`github-actions@…`](https://console.cloud.google.com/iam-admin/serviceaccounts?project=climbing-size-matters) lives in that project. It has no IAM roles; the store grants its access. Its JSON key is `11a8999f566fc1e6b5c8c309cb022cfaf1f77d51`, created 2024-10-23, with no expiry.
3. **Chrome Web Store:** the service account is linked to the group publisher in the Developer Dashboard [Account settings](https://chrome.google.com/webstore/devconsole/15d04cac-676d-48b9-a97d-9d57e9a55cbf/settings), under the service account setting. A publisher can have only one service account. The **contact email** on the same page is a different setting: it doesn't give API access, and it should be an address that receives mail.
4. **GitHub Actions:** the JSON key is stored in the `CHROME_SERVICE_ACCOUNT_JSON` secret. The workflow takes `client_email` and `private_key` from it for `wxt submit`.

## `wxt submit` settings

`wxt submit` reads these environment variables:

| Variable | Value |
| --- | --- |
| `CHROME_API_VERSION` | `v2` |
| `CHROME_PUBLISHER_ID` | `15d04cac-676d-48b9-a97d-9d57e9a55cbf` |
| `CHROME_EXTENSION_ID` | `igeaonjjikppbfcchekinmlhfehfcepp` |
| `CHROME_SERVICE_ACCOUNT_CLIENT_EMAIL` | `client_email` from the JSON |
| `CHROME_SERVICE_ACCOUNT_PRIVATE_KEY` | `private_key` from the JSON |

## Validate the Service Account is Valid

`wxt submit --dry-run` tests authentication without uploading anything.

```bash
SA="$(cat path/to/service-account.json)" && \
CHROME_API_VERSION=v2 \
CHROME_EXTENSION_ID=igeaonjjikppbfcchekinmlhfehfcepp \
CHROME_PUBLISHER_ID=15d04cac-676d-48b9-a97d-9d57e9a55cbf \
CHROME_SERVICE_ACCOUNT_CLIENT_EMAIL="$(jq -r .client_email <<<"$SA")" \
CHROME_SERVICE_ACCOUNT_PRIVATE_KEY="$(jq -r .private_key <<<"$SA")" \
pnpm wxt submit --dry-run --chrome-zip dist/climbing-size-matters-<version>-chrome.zip
```

If it works, it ends with `DRY RUN: Skipped upload and publishing`. A `403 PERMISSION_DENIED` means the service account isn't linked to the publisher (step 3).

## Rotating the key

1. In the service account's **Keys** tab in GCP, create a new JSON key.
2. Replace the secret: `gh secret set CHROME_SERVICE_ACCOUNT_JSON < path/to/service-account.json`.
3. Run the dry run above.
4. Delete the old key in GCP.

## Legacy credentials

The repo also has secrets `CLIENT_ID`, `CLIENT_SECRET` and `REFRESH_TOKEN`, from 2024. They were for the OAuth refresh-token method used by API v1.1, which stopped working on 2026-10-15. Nothing uses them. Delete them once the release workflow is running.
