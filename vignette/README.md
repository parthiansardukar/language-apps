# Vignette

A photo editor as an installable offline web app. Photos stay on the device.

Open on iPhone in Safari: https://parthiansardukar.github.io/language-apps/vignette/ then Share, Add to Home Screen.

The page is stored in pieces in `app/` and `samples/`. `build.sh` joins them, adds the FlashRaw decoder (MIT licence) from npm and draws the icons. On every push, the workflow in `/.github/workflows/pages.yml` runs it and publishes with GitHub Pages.
