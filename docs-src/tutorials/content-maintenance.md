# Content and Localization Maintenance

This tutorial describes recurring content updates for the portfolio. It does not replace `AGENTS.md`; it explains where the current content lives and what must be checked when it changes.

## Supported languages

Update all supported locale files whenever visible copy or SEO copy changes:

- `src/locales/it/translation.json`
- `src/locales/en/translation.json`
- `src/locales/fr/translation.json`
- `src/locales/de/translation.json`
- `src/locales/es/translation.json`

Avoid leaving raw i18n keys visible in the UI. Prefer concise professional wording over keyword stuffing.

## Editorial voice

Use first person for personal narrative and owner-authored portfolio copy. Keep
the explicit name or third person only for external attribution, quotations,
SEO entity identification, accessible destination names, or legal clarity.

## GitHub projects

Source data:

- `src/mock/githubProjects.js`
- localized project copy under `github_projects_page.projects.*`

Check:

- slug and category conventions;
- repository, live, package, documentation and coverage links;
- technologies and highlights;
- ordering strategy used by the existing data;
- card link names and mobile wrapping;
- pagination impact on `/github-projects/`.

Use shared technology labels for the languages, frameworks, platforms, and
tooling that explain how a project is built, tested, or delivered. Show major
versions for core technologies where the generation matters, such as TypeScript
5 versus 6 or Tailwind CSS 3 versus 4. Use unversioned names for tools such as
Vitest, Playwright, and axe. Include a minor or patch version only when it
explains a specific compatibility or architectural constraint.

Review the labels manually when a repository's stack materially changes. Verify
them against that repository's manifests and lockfiles, Maven or container
configuration, and CI or project documentation for tooling in use.

For a published library, use a `package` resource with an explicit `registry`
of `npm` or `maven-central`. Keep the visible label and accessible name for
each registry in every locale. The Home published-library metric counts these
package resources across registries.

Use an `adoption` resource to link a library to public evidence of its use in
other portfolio repositories. Give it a short visible label and a localized
accessible name that identifies the type of evidence. Describe what each
consumer checks and where the checks run. Keep historical test totals in the
linked evidence. The adoption resource does not count as a published package.

Focused tests usually live in `src/pages/githubProjects/GithubProjects.test.jsx`. Update E2E only when browser behavior, pagination, routing or published links change in a deployment-relevant way.

## Professional projects

Source data:

- `src/mock/projects.js`
- localized project type copy under `project_types`

Check:

- company grouping;
- date period format;
- current project ordering;
- filter behavior;
- concise descriptions suitable for a portfolio visitor.

Keep a short project description as a localized string. When a project has
multiple narrative paragraphs followed by one or more real responsibility
lists, use the shared structured-description contract documented below instead
of serializing headings and `-` markers inside a string.

Focused tests usually live in `src/pages/projects/Projects.test.jsx`.

## Certifications

Source data:

- `src/mock/certifications.js`
- localized certification page copy under `certifications_page`

Check:

- issue date format;
- certificate links or static certificate assets;
- sort order by date;
- accessible link labels;
- pagination range summary.

Focused tests usually live in `src/pages/certifications/Certifications.test.jsx`.

## Courses

Source data:

- `src/mock/courses.js`
- course cover assets under `src/assets`
- localized course copy under `courses_page`

Check:

- title, description, duration and technology labels;
- Udemy link and optional direct purchase link;
- image import and rendering constraints;
- accessible external link names;
- pagination range summary.

Focused tests usually live in `src/pages/courses/Courses.test.jsx`.

## Testimonials

Source data:

- `src/mock/testimonials.js`
- localized page copy under `testimonials_page`

Check:

- name, role, quote and optional avatar handling;
- quote length on mobile;
- semantic quote rendering;
- pagination range summary.

Focused tests usually live in `src/pages/testimonials/Testimonials.test.jsx`.

## Experience entries

Source data:

- `src/mock/experiences.js`
- localized experience descriptions and labels near the root translation keys

Every entry must declare one of the two section-owning categories:

- `professional` for employment, consulting, tutoring, teaching or other work
  performed by the portfolio owner;
- `education` for formal academic or technical education received by the
  portfolio owner.

Do not infer a category from an institution name or translation key. Future
training belongs to `professional` when it describes training delivered as an
activity, and to `education` when it describes a substantial learning path.
Short credentials and courses should normally remain in the existing
Certifications or Courses datasets instead of creating a third Experience
category.

Experience descriptions and the detailed AI-assisted RPG project use the
shared localized structure:

```js
{
  paragraphs: ["Narrative paragraph"],
  sections: [
    {
      label: "Optional visible heading",
      items: ["Clean list-item text"]
    }
  ]
}
```

Keep genuinely simple labels and prose as strings. Use `paragraphs` when copy
contains distinct narrative paragraphs, and `sections` when the UI presents a
real list. A section label is optional only when the preceding paragraph
already introduces the list clearly.

List items contain text only: never prefix them with `-`, `*`, `•` or `–`, and
do not store HTML, Markdown or formatting-only line breaks in structured
content. `StructuredDescription` owns `<p>`, headings, `<ul>`, `<li>`, visual
markers and expandable layout.

Every locale must preserve the same object shape, paragraph count, section
count, label presence and corresponding item counts. The localization contract
tests validate those rules, primitive/object/array type parity, empty values
and interpolation variables. Multiline testimonial quotes remain strings
because preserving the quoted source is more important than treating their
line breaks as portfolio-authored document structure.

Check:

- period format;
- reverse-chronological ordering inside each semantic section;
- professional history before education and every record rendered exactly once;
- featured-current-role layout across the full desktop grid;
- complete `9 + 2` collection without pagination while those counts remain compact;
- long translated descriptions;
- paragraph and section-list semantics for structured descriptions;
- accessibility of status badges and ordered career-history structure.

For long translations, verify expand/collapse after changing language and at
mobile and desktop widths. `ExpandableText` observes the unclipped content so
font and width changes update the preview. Use read-only text, headings and lists
inside the component. The full description stays available in assistive reading
order while the visual preview is collapsed. Check German and French wrapping
and horizontal overflow in the browser.

Focused tests usually live in `src/pages/experience/Experience.test.jsx`.

## Trading data

Source data:

- `src/mock/trading.js`

Check:

- monthly and yearly performance values;
- cumulative performance behavior;
- compact unavailable-value labels;
- chart colors and legend contrast;
- locale-specific percentage formatting and non-visual table fallback.

Focused tests usually live near `TradingPerformanceChart` and `src/pages/trading`.

## SEO and verification

When content affects page meaning, update route SEO copy in all locale files and check `src/config/seo.json` only if route policy changes.

Typical verification:

```bash
npm test -- --run
npm run build
```

For published documentation, coverage, sitemap, robots or GitHub Pages artifact changes, run:

```bash
npm run build:all
```
