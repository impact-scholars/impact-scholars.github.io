# Impact Scholars Gallery

The journal repository of the Neuromatch Impact Scholars Program, built with [oaktree-sapling](https://github.com/Open-Scholar-Nexus/oaktree-sapling).

**Live site:** https://impact-scholars.github.io/

The **Journal site** workflow builds the site and deploys it to GitHub Pages on every push to `main`. The papers it lists are in `registry/papers.yml`; each edition page shows the papers whose own `myst.yml` sets that edition.

## Run it locally

```bash
npm install
npx myst start
```
