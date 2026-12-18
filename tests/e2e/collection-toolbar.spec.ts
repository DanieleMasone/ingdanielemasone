import {expect, test} from '@playwright/test';

const collectionPages = [
  {path: 'projects/', heading: 'Progetti', summary: /1\u20136 di \d+ progetti/},
  {path: 'github-projects/', heading: 'Progetti GitHub', summary: /1\u20133 di \d+ repository/},
  {path: 'courses/', heading: 'I miei corsi online', summary: /1\u20136 di \d+ corsi/},
  {path: 'testimonials/', heading: 'Testimonianze', summary: /1\u20136 di \d+ testimonianze/},
  {path: 'certifications/', heading: 'Certificazioni', summary: /1\u20136 di \d+ certificazioni/},
];

for (const route of collectionPages) {
  test(`collection toolbar renders a concise range summary on ${route.path}`, async ({page}) => {
    await page.goto(route.path);

    await expect(page.getByRole('heading', {name: route.heading})).toBeVisible();
    await expect(page.getByTestId('collection-summary')).toHaveText(route.summary);
  });
}

test('collection pagination keeps keyboard focus and announces changed ranges', async ({page}) => {
  await page.goto('courses/');

  const summary = page.getByTestId('collection-summary');
  const pagination = page.getByRole('navigation', {name: 'Paginazione'});
  const nextButton = pagination.getByRole('button', {name: 'Successivo'});
  const liveRegion = page.getByTestId('collection-range-announcement');

  await expect(summary).toHaveText(/1\u20136 di \d+ corsi/);
  await expect(pagination.getByTestId('pagination-info')).toHaveAttribute('aria-current', 'page');
  await expect(liveRegion).toBeEmpty();

  await nextButton.focus();
  await page.keyboard.press('Enter');

  await expect(summary).toHaveText(/7\u2013\d+ di \d+ corsi/);
  await expect(liveRegion).toContainText(/Visualizzazione degli elementi da 7/);
  await expect(nextButton).toBeFocused();
});

test('outgoing repository links become inert during the pagination animation', async ({page}) => {
  await page.goto('github-projects/');
  const outgoingLink = page.getByRole('region', {name: 'Enterprise Architecture Rules'}).getByRole('link').first();
  await expect(outgoingLink).toBeVisible();
  const next = page.getByRole('button', {name: 'Successivo'});
  const becameInert = await outgoingLink.evaluate(async (link, nextButton) => {
    if (!(nextButton instanceof HTMLButtonElement)) throw new Error('Expected the next page button');
    const outcome = new Promise((resolve) => {
      const observer = new MutationObserver(() => {
        if (link.closest('[inert]') || !link.isConnected) {
          observer.disconnect();
          resolve(link.isConnected);
        }
      });
      observer.observe(document.querySelector('main')!, {subtree: true, attributes: true, childList: true});
    });

    nextButton.click();
    return await outcome;
  }, await next.elementHandle());
  expect(becameInert).toBe(true);
  await expect(page.getByTestId('collection-summary')).toHaveText(/4–6 di \d+ repository/);
});

test.describe('mobile collection toolbar', () => {
  test.use({viewport: {width: 390, height: 844}, isMobile: true});

  test('GitHub Projects keeps the summary and pagination usable without horizontal overflow', async ({page}) => {
    await page.goto('github-projects/');

    await expect(page.getByRole('heading', {name: 'Progetti GitHub'})).toBeVisible();
    await expect(page.getByTestId('collection-summary')).toHaveText('1–3 di 14 repository');
    const library = page.getByRole('region', {name: 'Enterprise Architecture Rules'});
    await expect(library.getByRole('link')).toHaveCount(6);
    await expect(library.getByRole('link', {name: 'Artefatto su Maven Central: Enterprise Architecture Rules'}))
      .toBeVisible();
    await expect(page.getByRole('navigation', {name: 'Paginazione'})).toBeVisible();

    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));

    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
  });
});

test('library integrations remain readable and keyboard reachable across layouts', async ({page}) => {
  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
  await page.goto('github-projects/');

  for (const locale of [
    {code: 'de', label: 'Integrationen und CI-Nachweise'},
    {code: 'fr', label: 'Intégrations et résultats de CI'},
  ]) {
    await page.evaluate(code => localStorage.setItem('i18nextLng', code), locale.code);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', locale.code);
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);

    const library = page.getByRole('region', {name: 'Enterprise Architecture Rules'});
    const evidence = library.getByRole('link', {name: `${locale.label}: Enterprise Architecture Rules`});
    await expect(evidence).toHaveAttribute('href', /\/consumer-examples\.md#published-100-integrations$/);

    for (const {width, columns} of [{width: 320, columns: 1}, {width: 768, columns: 2}, {width: 1440, columns: 2}]) {
      await page.setViewportSize({width, height: 900});
      const geometry = await library.getByRole('link').evaluateAll(links => links.map(link => {
        const {x, y} = link.getBoundingClientRect();
        return {x, y, overflow: link.scrollWidth - link.clientWidth};
      }));
      const layout = `${locale.code} at ${width}px`;
      expect(new Set(geometry.map(({x}) => x)).size, layout).toBe(columns);
      expect(new Set(geometry.map(({y}) => y)).size, layout).toBe(6 / columns);
      expect(Math.max(...geometry.map(({overflow}) => overflow)), layout).toBeLessThanOrEqual(1);
      const overflow = await page.locator('html').evaluate(el => el.scrollWidth - el.clientWidth);
      expect(overflow, layout).toBeLessThanOrEqual(1);
    }

    await library.getByRole('link', {name: 'Coverage: Enterprise Architecture Rules'}).focus();
    await page.keyboard.press('Tab');
    await expect(evidence).toBeFocused();
  }
});
