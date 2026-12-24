# itznan.tech

Personal portfolio site for Vishal (Itznan), built with [Astro](https://astro.build/) (static output, plain CSS and JS) and deployed to GitHub Pages.

## Prerequisites

- Node.js `>=22.23.4` (see `.nvmrc` for version `24`)

## Local development

```sh
npm install
npm run dev
```

## Build & preview

```sh
npm run build
npm run preview
```

Output is written to `dist/`.

## Add or update a project

Edit [`src/data/projects.js`](src/data/projects.js). Each entry needs `name`, `url`, `lang`, and `note` (plus optional `llmsNote` if `llms.txt` wording should differ). Both the `~/projects` section and `/llms.txt` update automatically on build.

To hide or show the `~/2027` section and nav links, toggle `showCapsule` in [`src/data/site.js`](src/data/site.js).

## Deploy

Pushing to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds the site with `withastro/action` and deploys it via `actions/deploy-pages`.
