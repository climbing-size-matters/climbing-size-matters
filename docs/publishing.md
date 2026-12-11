## How to Publish

Currently we are only planning on publishing as a Chrome* web extension.

## Chromium-based browsers

### Generating a Zip File

We have a script for this: `pnpm zip`. This uses `wxt` to generate a zip file in our
output folder (`dist`).

The extension version comes from `version` in `package.json`. See
[release-process.md](release-process.md) for how to cut a release.

### Publishing the Extension

#### Setup / Pre-requisites

To enable all contributors to publish, we have a
- `climbing-size-matters` Google group
- Chrome Web Store group publisher syncing to that Google Group

In order to publish, you'll need to
1. Join the Google Group: https://groups.google.com/g/climbing-size-matters/join
2. Register a Chrome Web Store developer account (see [Chrome developer docs](https://developer.chrome.com/docs/webstore/register))
    - Note: this does incur a one-time $5 fee

#### Publish Manually
Follow the docs for [how to publish](https://developer.chrome.com/docs/webstore/publish).

Currently we have uploaded an item under the Climbing Size Matters group publisher:
[item for Climbing Size Matters](https://chrome.google.com/webstore/devconsole/15d04cac-676d-48b9-a97d-9d57e9a55cbf/igeaonjjikppbfcchekinmlhfehfcepp/edit/status).
It needs to go through review after it gets submitted.

#### Publish Automatically
This currently isn't set up yet, but we have set up the pre-requisites, including
- a GCP project with the [Chrome Web Store API enabled](https://console.cloud.google.com/apis/api/chromewebstore.googleapis.com/metrics?project=climbing-size-matters)
- a service account linked to the Chrome Web Store item (`github-actions@climbing-size-matters.iam.gserviceaccount.com`)
- a github secret `CHROME_SERVICE_ACCOUNT_JSON` storing it

For more in-depth coverage of the configuration, see
[publishing-chrome-configuration.md](publishing-chrome-configuration.md).

Eventually we will want to automate the publication in a CD pipeline using the
[Chrome Web Store Publish API](https://developer.chrome.com/docs/webstore/using-api).

### Accessing the published extension in the Chrome Web Store

Currently this is only enabled for testing users, so we can't search for it.

We have to go directly using the URL built from our org (`climbing-size-matters`) and
the item ID. Currently this is https://chromewebstore.google.com/detail/climbing-size-matters/igeaonjjikppbfcchekinmlhfehfcepp
