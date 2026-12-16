import AxeBuilder from '@axe-core/playwright';
import {expect, test, type Page} from '@playwright/test';

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function expectNoAxeViolations(page: Page) {
  const {violations} = await new AxeBuilder({page}).withTags(wcagTags).analyze();
  const details = violations.flatMap(({id, impact, helpUrl, nodes}) => [
    `${id} (${impact}): ${helpUrl}`,
    ...nodes.map(({target, failureSummary}) => `  ${target.join(' > ')}: ${failureSummary}`),
  ]).join('\n');

  expect(violations.map(({id}) => id), details).toEqual([]);
}

test.use({colorScheme: 'light', contextOptions: {reducedMotion: 'reduce'}});

test('Home passes automated WCAG checks in light mode', async ({page}) => {
  await page.goto('./');
  await expect(page.getByRole('heading', {level: 1, name: 'Daniele Masone'})).toBeVisible();
  await expect(page.getByRole('link', {name: /Esplora i progetti GitHub/i})).toBeVisible();
  await expectNoAxeViolations(page);
});

test('GitHub Projects passes automated WCAG checks in dark mode', async ({page}) => {
  await page.emulateMedia({colorScheme: 'dark'});
  await page.goto('github-projects/');
  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  await expect(page.getByRole('heading', {level: 1, name: 'Progetti GitHub'})).toBeVisible();
  await expect(page.getByText(/1\u20133 di \d+ repository/)).toBeVisible();
  await expectNoAxeViolations(page);
});

test('mobile navigation and open language options pass automated WCAG checks', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('./');
  await expect(page.getByRole('heading', {level: 1, name: 'Daniele Masone'})).toBeVisible();
  await page.getByRole('button', {name: /Apri menu di navigazione/i}).click();
  const mobileNavigation = page.getByRole('navigation', {name: /Navigazione mobile/i});
  await expect(mobileNavigation).toBeVisible();
  await mobileNavigation.getByRole('button', {name: /Seleziona lingua/}).click();
  await expect(mobileNavigation.getByRole('group', {name: 'Lingue disponibili'})).toBeVisible();
  await expectNoAxeViolations(page);
});

test('Courses passes automated WCAG checks', async ({page}) => {
  await page.goto('courses/');
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
  await expect(page.getByRole('heading', {level: 1, name: 'I miei corsi online'})).toBeVisible();
  await expect(page.locator('main a[rel~="sponsored"][href*="udemy.com"]').first()).toBeVisible();
  await expectNoAxeViolations(page);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`Trading monthly and annual summaries pass automated WCAG checks in ${colorScheme} mode`, async ({page}) => {
    await page.emulateMedia({colorScheme});
    await page.goto('trading/');
    await expect.poll(() => page.locator('html').evaluate(el => el.classList.contains('dark'))).toBe(colorScheme === 'dark');
    await expect(page.getByRole('heading', {level: 1, name: 'La mia attività di Trading'})).toBeVisible();
    await expect(page.locator('main a[rel~="sponsored"][href*="etoro"]')).toBeVisible();

    const performance = page.locator('section').filter({
      has: page.getByRole('heading', {level: 2, name: 'Performance', exact: true}),
    });
    const positive = performance.getByText(/^\+\d+,\d{2}%$/).and(page.locator('p')).first();
    const negative = performance.getByText(/^-\d+,\d{2}%$/).and(page.locator('p')).first();

    await expect(performance.getByRole('img', {name: 'Performance - Vista mensile'})).toBeVisible();
    await expect(positive).toBeVisible();
    await expect(negative).toBeVisible();
    await expect(performance.getByText('N/D', {exact: true}).first()).toBeVisible();
    await expectNoAxeViolations(page);

    await performance.getByRole('button', {name: 'Vista annuale'}).click();
    await expect(performance.getByRole('img', {name: 'Performance - Vista annuale'})).toBeVisible();
    await expect(positive).toBeVisible();
    await expect(negative).toBeVisible();
    await expectNoAxeViolations(page);
  });
}

test('CTA foreground and background reach 4.5:1 across pointer and focus states', async ({page}) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');

  for (const theme of ['light', 'dark'] as const) {
    await page.emulateMedia({colorScheme: theme});
    for (const [route, destinations] of [
      ['courses/', ['main a[rel~="sponsored"][href*="udemy.com"]']],
      ['trading/', ['main a[href*="etoro.com"]', 'main a[rel~="sponsored"][href*="etoro.tw"]']],
    ] as const) {
      await page.goto(route);
      for (const destination of destinations) {
        const link = page.locator(destination).first();
        await link.scrollIntoViewIfNeeded();
        const contrast = () => link.evaluate((element) => {
          const luminance = (color: string) => {
            const [r, g, b] = color.match(/\d+/g)!.map((channel) => Number(channel) / 255)
              .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          const {color, backgroundColor} = getComputedStyle(element);
          const foreground = luminance(color);
          const background = luminance(backgroundColor);
          return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
        });
        const backgroundColor = () => link.evaluate(element => getComputedStyle(element).backgroundColor);
        await page.mouse.move(0, 0);
        await expect.poll(contrast, {message: `${route} ${theme} default`}).toBeGreaterThanOrEqual(4.5);
        const defaultColor = await backgroundColor();
        await page.keyboard.press('Tab');
        await link.focus();
        await expect.poll(() => link.evaluate(el => el.matches(':focus-visible'))).toBe(true);
        await expect.poll(contrast, {message: `${route} ${theme} focus`}).toBeGreaterThanOrEqual(4.5);

        await link.hover();
        await expect.poll(backgroundColor).not.toBe(defaultColor);
        await expect.poll(contrast, {message: `${route} ${theme} hover`}).toBeGreaterThanOrEqual(4.5);
        const hoverColor = await backgroundColor();

        // Hold the real CSS pressed state while measuring without following the outbound link.
        const {root} = await cdp.send('DOM.getDocument');
        const {nodeId} = await cdp.send('DOM.querySelector', {nodeId: root.nodeId, selector: destination});
        await cdp.send('CSS.forcePseudoState', {nodeId, forcedPseudoClasses: ['hover', 'active']});
        await expect.poll(backgroundColor).not.toBe(hoverColor);
        await expect.poll(contrast, {message: `${route} ${theme} active`}).toBeGreaterThanOrEqual(4.5);
        await cdp.send('CSS.forcePseudoState', {nodeId, forcedPseudoClasses: []});
      }
    }
  }
});
