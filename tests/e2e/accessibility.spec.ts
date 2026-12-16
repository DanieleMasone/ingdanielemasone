import {expect, test} from '@playwright/test';

test('keyboard users can reach and use the skip link', async ({page}) => {
  await page.goto('./');

  const skipLink = page.getByRole('link', {name: 'Vai al contenuto principale'});
  await page.keyboard.press('Tab');
  await expect(skipLink).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
});

test('desktop header controls are keyboard reachable', async ({page}) => {
  await page.goto('./');

  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', {name: /Homepage di Daniele Masone/i})).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', {name: 'Home', exact: true})).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', {name: 'Portfolio'})).toBeFocused();
});

test('reverse keyboard navigation scrolls focused controls past the sticky header', async ({page}) => {
  await page.setViewportSize({width: 390, height: 650});
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('experience/');
  const card = page.getByTestId('experience-card').first();
  const previous = card.getByRole('button', {name: 'Mostra tutto'});
  await card.getByRole('button', {name: 'Mostra tecnologie'}).focus();
  await previous.evaluate(element => window.scrollTo({
    top: window.scrollY + element.getBoundingClientRect().top - 10,
    behavior: 'instant'
  }));
  await page.keyboard.press('Shift+Tab');
  await expect(previous).toBeFocused();
  await expect.poll(() => previous.evaluate(element => (
    element.getBoundingClientRect().top - document.querySelector('header')!.getBoundingClientRect().bottom
  ))).toBeGreaterThanOrEqual(0);
});

test('home proof content reflows with reduced motion and 200% text', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});

  const expectFocusLayout = async (columns: number) => {
    const items = page.getByRole('list', {name: 'Aree di focus', exact: true}).getByRole('listitem');
    await expect(items).toHaveCount(5);
    const geometry = await items.evaluateAll((elements) => elements.map((item) => {
      const box = item.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(item);
      const contentFits = [...range.getClientRects()].every((rect) =>
        rect.left >= box.left - 1 && rect.right <= box.right + 1
        && rect.top >= box.top - 1 && rect.bottom <= box.bottom + 1
      );
      return {x: box.x, y: Math.round(box.y), bottom: Math.round(box.bottom), width: box.width, contentFits};
    }));

    expect(geometry.every((item) => item.contentFits)).toBe(true);
    const widths = geometry.map((item) => item.width);
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
    for (const [index, item] of geometry.entries()) {
      expect(item.x).toBeCloseTo(geometry[index % columns].x, 0);
      expect(item.y).toBe(geometry[index - index % columns].y);
      if (index >= columns) expect(item.y).toBeGreaterThanOrEqual(geometry[index - columns].bottom);
    }
    if (columns === 2) expect(geometry[1].x).toBeGreaterThan(geometry[0].x);
  };

  for (const viewport of [
    {width: 1440, height: 900},
    {width: 1024, height: 900},
    {width: 768, height: 1024},
    {width: 390, height: 844},
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('./');

    await expect(page.getByRole('heading', {level: 1, name: 'Daniele Masone'})).toBeVisible();
    await expect(page.locator('main dd')).toHaveCount(4);

    const valueOffsetsByRow = await page.getByTestId('home-metrics')
      .locator(':scope > div')
      .evaluateAll((cards) => {
        const rows = new Map<number, number[]>();

        for (const card of cards) {
          const rowTop = Math.round(card.getBoundingClientRect().top);
          const valueTop = card.querySelector('dd')?.getBoundingClientRect().top;

          if (valueTop === undefined) continue;
          rows.set(rowTop, [...(rows.get(rowTop) ?? []), valueTop]);
        }

        return [...rows.values()].map((positions) => Math.max(...positions) - Math.min(...positions));
      });

    expect(valueOffsetsByRow.every((offset) => offset <= 1)).toBe(true);
    await expectFocusLayout(viewport.width === 390 ? 1 : 2);

    const overflow = await page.evaluate(() => (
      document.documentElement.scrollWidth - document.documentElement.clientWidth
    ));
    expect(overflow).toBeLessThanOrEqual(1);
  }

  const primaryActionBox = await page.getByRole('link', {name: /Esplora i progetti GitHub/i}).boundingBox();
  const profileBox = await page.getByTestId('page-grid').boundingBox();

  expect(primaryActionBox).not.toBeNull();
  expect(profileBox).not.toBeNull();
  expect(primaryActionBox!.y).toBeLessThan(profileBox!.y);
  expect(primaryActionBox!.y + primaryActionBox!.height).toBeLessThanOrEqual(844);

  await page.setViewportSize({width: 1280, height: 800});
  await page.goto('./');
  await page.addStyleTag({content: 'html { font-size: 200% !important; }'});

  const enlargedTextOverflow = await page.evaluate(() => (
    document.documentElement.scrollWidth - document.documentElement.clientWidth
  ));
  expect(enlargedTextOverflow).toBeLessThanOrEqual(1);
  await expect(page.getByRole('link', {name: /Esplora i progetti GitHub/i})).toBeVisible();
  await expectFocusLayout(1);
});

test.describe('mobile keyboard navigation', () => {
  test.use({viewport: {width: 390, height: 844}, isMobile: true});

  test('mobile menu opens and closes from the keyboard-accessible control', async ({page}) => {
    await page.goto('./');

    const menuButton = page.getByRole('button', {name: /Apri menu di navigazione/i});
    await menuButton.focus();
    await page.keyboard.press('Enter');

    await expect(page.getByRole('navigation', {name: /Navigazione mobile/i})).toBeVisible();
    await expect(page.getByRole('button', {name: /Chiudi menu di navigazione/i})).toBeFocused();

    await page.getByRole('link', {name: 'Home', exact: true}).focus();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('navigation', {name: /Navigazione mobile/i})).toBeHidden();
    await expect(page.getByRole('button', {name: /Apri menu di navigazione/i})).toBeFocused();
  });
});

test('nested mobile language options handle Escape and keyboard selection before the parent', async ({page}) => {
  await page.setViewportSize({width: 390, height: 330});
  await page.goto('./');

  const menu = page.getByRole('button', {name: /menu di navigazione/});
  await menu.press('Enter');
  const navigation = page.getByRole('navigation', {name: 'Navigazione mobile'});
  const language = navigation.getByRole('button', {name: /Seleziona lingua/});

  await language.press('Space');
  await page.keyboard.press('Tab');
  await expect(navigation.getByRole('button', {name: 'English'})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(language).toBeFocused();
  await expect(language).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(navigation).toBeHidden();
  await expect(menu).toBeFocused();

  await menu.press('Enter');
  await language.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(navigation.getByRole('button', {name: 'Italiano Lingua corrente'})).toBeFocused();
  await page.keyboard.press('Space');
  await expect(language).toBeFocused();
  await expect(language).toHaveAttribute('aria-expanded', 'false');

  await language.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', {name: 'EN. Select language: English'})).toBeFocused();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('navigation', {name: 'Mobile navigation'})).toBeVisible();
});

test('desktop language options close when Tab or Shift+Tab leaves their disclosure', async ({page}) => {
  await page.goto('./');
  const language = page.getByRole('button', {name: /Seleziona lingua/});
  const group = page.getByRole('group', {name: 'Lingue disponibili'});
  await language.press('Enter');
  await group.getByRole('button', {name: 'Español'}).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', {name: 'Modalità scura'})).toBeFocused();
  await expect(language).toHaveAttribute('aria-expanded', 'false');

  await language.press('Enter');
  await page.keyboard.press('Tab');
  await expect(group.getByRole('button', {name: 'English'})).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(language).toBeFocused();
  await expect(language).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', {name: 'Portfolio'})).toBeFocused();
  await expect(language).toHaveAttribute('aria-expanded', 'false');

  await language.click();
  await page.getByRole('link', {name: 'Home', exact: true}).click();
  await expect(language).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('link', {name: 'Home', exact: true})).toBeFocused();
});

test('short mobile navigation scrolls focused options into view with enlarged German text', async ({page}) => {
  await page.setViewportSize({width: 580, height: 270});
  await page.emulateMedia({reducedMotion: 'reduce', colorScheme: 'dark'});
  await page.addInitScript(() => localStorage.setItem('i18nextLng', 'de'));
  await page.goto('./');
  await page.addStyleTag({content: 'html { font-size: 200% !important; }'});

  const menu = page.getByRole('button').and(page.locator('[aria-controls="mobile-navigation"]'));
  await menu.press('Enter');
  const navigation = page.getByRole('navigation').filter({has: page.getByRole('button', {name: /Sprache auswählen/})});
  const language = navigation.getByRole('button', {name: /Sprache auswählen/});
  await language.press('Enter');
  for (let index = 0; index < 5; index++) await page.keyboard.press('Tab');
  const option = navigation.getByRole('button', {name: 'Español'});
  await expect(option).toBeFocused();
  await expect(option).toBeInViewport({ratio: 0.99});
  await page.keyboard.press('Escape');

  const portfolio = navigation.getByRole('button', {name: 'Portfolio'});
  await portfolio.press('Enter');
  for (let index = 0; index < 7; index++) await page.keyboard.press('Tab');
  const trading = navigation.getByRole('link', {name: 'Trading', exact: true});
  await expect(trading).toBeFocused();
  await expect(trading).toBeInViewport({ratio: 0.99});
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(580);

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/trading\/$/);
  await expect(navigation).toBeHidden();
  await expect(page.getByRole('main')).toBeFocused();
});

test.describe('mobile pointer dismissal', () => {
  test.use({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true});

  test('tapping within navigation closes only the language options', async ({page}) => {
    await page.goto('./');
    await page.getByRole('button', {name: 'Apri menu di navigazione'}).tap();
    const navigation = page.getByRole('navigation', {name: 'Navigazione mobile'});
    const language = navigation.getByRole('button', {name: /Seleziona lingua/});
    await language.tap();
    await navigation.getByRole('button', {name: 'Modalità scura'}).tap();
    await expect(language).toHaveAttribute('aria-expanded', 'false');
    await expect(navigation).toBeVisible();
    await page.getByRole('heading', {level: 1}).tap();
    await expect(navigation).toBeHidden();
  });
});

test('theme remains synchronized across responsive header layouts when storage fails', async ({page}) => {
  await page.addInitScript(() => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'theme') throw new DOMException('Storage unavailable', 'SecurityError');
      setItem.call(this, key, value);
    };
  });
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('experience/');

  await page.getByRole('button', {name: 'Apri menu di navigazione'}).click();
  await page.getByRole('button', {name: 'Modalità scura'}).click();

  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.getByRole('button', {name: 'Chiudi menu di navigazione'}).click();

  await page.setViewportSize({width: 768, height: 1024});
  const desktopThemeToggle = page.getByRole('button', {name: 'Modalità scura'});

  await expect(desktopThemeToggle).toHaveAttribute('aria-pressed', 'true');
  await desktopThemeToggle.click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await expect(desktopThemeToggle).toHaveAttribute('aria-pressed', 'false');
  await desktopThemeToggle.press('Space');
  await page.setViewportSize({width: 390, height: 844});
  const menu = page.getByRole('button', {name: 'Apri menu di navigazione'});
  await expect(menu).toBeFocused();
  await menu.press('Enter');
  await expect(page.getByRole('button', {name: 'Modalità scura'})).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('responsive navigation surfaces close when crossing the desktop breakpoint', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('./');

  const mobileMenuButton = page.getByRole('button', {name: 'Apri menu di navigazione'});
  const portfolioButton = page.getByRole('button', {name: 'Portfolio'});
  await mobileMenuButton.click();
  await expect(page.getByRole('navigation', {name: 'Navigazione mobile'})).toBeVisible();

  await page.setViewportSize({width: 768, height: 1024});
  await expect(page.getByRole('navigation', {name: 'Navigazione mobile'})).toBeHidden();
  await expect(portfolioButton).toBeFocused();

  await page.setViewportSize({width: 390, height: 844});
  await expect(page.getByRole('navigation', {name: 'Navigazione mobile'})).toBeHidden();
  await expect(mobileMenuButton).toBeFocused();
  await expect(mobileMenuButton).toHaveAttribute('aria-expanded', 'false');

  await page.setViewportSize({width: 768, height: 1024});
  await expect(portfolioButton).toBeFocused();
  const language = page.getByRole('button', {name: /Seleziona lingua/});
  await language.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', {name: 'English'})).toBeFocused();
  await page.setViewportSize({width: 390, height: 844});
  await expect(mobileMenuButton).toBeFocused();
  await page.setViewportSize({width: 768, height: 1024});
  await expect(portfolioButton).toBeFocused();
  await expect(language).toHaveAttribute('aria-expanded', 'false');

  await portfolioButton.click();
  await expect(page.getByRole('group', {name: 'Navigazione portfolio'})).toBeVisible();

  await page.setViewportSize({width: 390, height: 844});
  await expect(page.getByRole('button', {name: 'Apri menu di navigazione'})).toBeFocused();
  await page.setViewportSize({width: 768, height: 1024});
  await expect(portfolioButton).toBeFocused();
  await expect(page.getByRole('group', {name: 'Navigazione portfolio'})).toBeHidden();
  await expect(portfolioButton).toHaveAttribute('aria-expanded', 'false');
});

test('client-side route changes reset scroll and focus the main landmark', async ({page}) => {
  await page.goto('experience/');
  await expect(page.getByRole('heading', {level: 1, name: 'Esperienza e formazione'})).toBeVisible();

  await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  await page.getByRole('button', {name: 'Portfolio'}).click();
  await page.getByRole('group', {name: 'Navigazione portfolio'})
    .getByRole('link', {name: 'Progetti', exact: true})
    .click();

  await expect(page).toHaveURL(/\/ingdanielemasone\/projects\/$/);
  await expect(page.locator('#main-content')).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.getByRole('heading', {level: 1, name: 'Progetti'})).toBeVisible();
});

test('trading chart exposes a non-visual data table fallback', async ({page}) => {
  await page.goto('trading/');

  await expect(page.getByRole('heading', {name: 'La mia attività di Trading'})).toBeVisible();
  await expect(page.getByRole('img', {name: /Performance - Vista Mensile/i})).toBeVisible();
  await expect(page.getByRole('table', {name: /Performance - Vista Mensile/i})).toBeAttached();
});

test('Trading actions and German labels fit a tablet with 200% text', async ({page}) => {
  await page.setViewportSize({width: 768, height: 650});
  await page.addInitScript(() => localStorage.setItem('i18nextLng', 'de'));
  await page.goto('trading/');
  await page.addStyleTag({content: 'html { font-size: 200% !important; }'});
  const main = page.getByRole('main');
  await expect(main.getByRole('img', {name: /Performance/})).toBeVisible();
  await expect.poll(() => main.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});

test('trading monthly return labels fit inside their cards at and above the grid breakpoint', async ({page}) => {
  await page.goto('trading/');

  const performance = page.locator('section').filter({
    has: page.getByRole('heading', {name: 'Performance', exact: true}),
  });
  const labels = performance.getByText('Rendimento', {exact: true})
    .and(page.locator('p'))
    .filter({visible: true});

  for (const width of [640, 1440]) {
    await page.setViewportSize({width, height: 900});
    await expect(labels).toHaveCount(12);
    await expect.poll(() => labels.evaluateAll((nodes) => Math.max(...nodes.map((node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const text = range.getBoundingClientRect();
      const label = node.getBoundingClientRect();
      return Math.max(label.left - text.left, text.right - label.right);
    }))), `return label overflow at ${width}px`).toBeLessThanOrEqual(1);
  }
});

test('trading year selector stays visually connected to the monthly summary on desktop', async ({page}) => {
  await page.setViewportSize({width: 1366, height: 768});
  await page.goto('trading/');

  const periodSelector = page.getByRole('group', {name: 'Periodo'});
  const selectedYear = periodSelector.getByRole('button', {name: '2026'});
  await expect(periodSelector).toBeVisible();
  await expect(selectedYear).toHaveAttribute('aria-pressed', 'true');

  const selectorBox = await periodSelector.boundingBox();
  const monthlySummaryBox = await page.getByText('Gen', {exact: true}).evaluateAll((labels) => {
    const visibleLabel = labels.find((label) => {
      const {height, width} = label.getBoundingClientRect();
      return height > 0 && width > 0;
    });
    const summary = visibleLabel?.parentElement?.parentElement;
    const box = summary?.getBoundingClientRect();

    return box ? {x: box.x, y: box.y, width: box.width, height: box.height} : null;
  });

  expect(selectorBox).not.toBeNull();
  expect(monthlySummaryBox).not.toBeNull();
  const verticalGap = monthlySummaryBox!.y - (selectorBox!.y + selectorBox!.height);
  expect(verticalGap).toBeGreaterThanOrEqual(12);
  expect(verticalGap).toBeLessThanOrEqual(24);

  await periodSelector.getByRole('button', {name: '2025'}).click();
  await expect(periodSelector.getByRole('button', {name: '2025'}))
    .toHaveAttribute('aria-pressed', 'true');

  const overflow = await page.evaluate(() => (
    document.documentElement.scrollWidth - document.documentElement.clientWidth
  ));
  expect(overflow).toBeLessThanOrEqual(1);
});

test('structured experience and project descriptions expand with semantic lists', async ({page}) => {
  await page.goto('experience/');

  const currentExperience = page.getByTestId('experience-card').first();
  const experienceToggle = currentExperience.getByRole('button', {name: 'Mostra tutto'});
  await expect(currentExperience.getByRole('heading', {level: 4, name: 'Focus principali'})).toBeAttached();
  await experienceToggle.click();
  await expect(currentExperience.getByRole('button', {name: 'Mostra meno'}))
    .toHaveAttribute('aria-expanded', 'true');
  await expect(currentExperience.getByRole('heading', {level: 4, name: 'Focus principali'})).toBeVisible();
  await expect(currentExperience.getByRole('listitem')).toHaveCount(8);

  await page.goto('projects/');

  const currentProject = page.getByTestId('project-card').first();
  const projectToggle = currentProject.getByRole('button', {name: 'Mostra tutto'});
  await projectToggle.click();
  await expect(currentProject.getByRole('button', {name: 'Mostra meno'}))
    .toHaveAttribute('aria-expanded', 'true');
  await expect(currentProject.getByRole('heading', {level: 3, name: 'Responsabilità principali'})).toBeVisible();
  await expect(currentProject.getByRole('listitem')).toHaveCount(7);
});

test('plain course and testimonial descriptions expand and collapse at narrow widths', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.emulateMedia({reducedMotion: 'reduce', colorScheme: 'dark'});
  for (const route of ['courses/', 'testimonials/']) {
    await page.goto(route);
    await page.addStyleTag({content: 'html { font-size: 200% !important; }'});
    const toggle = page.getByRole('button', {name: 'Mostra tutto'}).first();
    const controlledId = await toggle.getAttribute('aria-controls');
    const description = page.locator(`[id="${controlledId}"]`);
    const isClipped = () => description.evaluate(el => el.scrollHeight > el.clientHeight + 1);
    await expect.poll(isClipped).toBe(true);
    await toggle.press('Enter');
    const collapse = page.locator(`button[aria-controls="${controlledId}"]`);
    await expect(collapse).toHaveAttribute('aria-expanded', 'true');
    await expect.poll(isClipped).toBe(false);
    await collapse.press('Space');
    await expect(collapse).toHaveAttribute('aria-expanded', 'false');
    await expect.poll(isClipped).toBe(true);
  }
});

test('experience exposes professional history and education as visible semantic sections', async ({page}) => {
  await page.goto('experience/');

  await expect(page.getByRole('heading', {level: 1, name: 'Esperienza e formazione'})).toBeVisible();

  const professionalSection = page.locator(
    'section[aria-labelledby="professional-experience-heading"]',
  );
  const educationSection = page.locator('section[aria-labelledby="education-heading"]');

  await expect(professionalSection.getByRole('heading', {
    level: 2,
    name: 'Esperienze professionali',
  })).toBeVisible();
  await expect(educationSection.getByRole('heading', {level: 2, name: 'Formazione'})).toBeVisible();
  await expect(professionalSection.locator(':scope > ol > li')).toHaveCount(9);
  await expect(educationSection.locator(':scope > ol > li')).toHaveCount(2);
  await expect(page.getByRole('navigation', {name: 'Paginazione'})).toHaveCount(0);
});

test('experience reflows at 320 CSS pixels with long translated content and usable targets', async ({page}) => {
  await page.goto('experience/');

  await page.getByRole('button', {name: 'IT. Seleziona lingua: Italiano'}).click();
  await page.getByRole('button', {name: 'Deutsch', exact: true}).click();
  await page.setViewportSize({width: 320, height: 800});

  await expect(page.getByRole('heading', {
    level: 1,
    name: 'Berufserfahrung und Ausbildung',
  })).toBeVisible();
  await expect(page.getByTestId('experience-card')).toHaveCount(11);

  const metrics = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);

  const targetSizes = await page.getByRole('button', {
    name: /Mehr anzeigen|Technologien anzeigen/,
  }).evaluateAll((buttons) => buttons.map((button) => {
    const {height, width} = button.getBoundingClientRect();
    return {height, width};
  }));

  expect(targetSizes.length).toBeGreaterThan(0);
  expect(targetSizes.every(({height, width}) => height >= 24 && width >= 24)).toBe(true);

  const educationDisclosure = page
    .locator('section[aria-labelledby="education-heading"]')
    .getByRole('button', {name: 'Technologien anzeigen'})
    .last();
  await educationDisclosure.scrollIntoViewIfNeeded();
  await educationDisclosure.focus();
  await expect(educationDisclosure).toBeFocused();

  const [controlBox, headerBox] = await Promise.all([
    educationDisclosure.boundingBox(),
    page.getByRole('banner').boundingBox(),
  ]);
  expect(controlBox).not.toBeNull();
  expect(headerBox).not.toBeNull();
  expect(controlBox!.y).toBeGreaterThanOrEqual(headerBox!.y + headerBox!.height);
  expect(controlBox!.y + controlBox!.height).toBeLessThanOrEqual(800);

  await page.keyboard.press('Enter');
  await expect(educationDisclosure).toHaveAttribute('aria-expanded', 'true');
});

test('changed legal and disclosure surfaces reflow without horizontal overflow', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});

  const routes = ['privacy/', 'cookie-policy/', 'courses/', 'trading/'];
  const viewports = [
    {width: 1440, height: 900},
    {width: 768, height: 1024},
    {width: 390, height: 844},
  ];

  for (const viewport of viewports) {
    await page.setViewportSize(viewport);

    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator('main')).toBeVisible();

      const overflow = await page.evaluate(() => (
        document.documentElement.scrollWidth - document.documentElement.clientWidth
      ));
      expect(overflow).toBeLessThanOrEqual(1);
    }
  }

  await page.setViewportSize({width: 640, height: 900});
  await page.goto('privacy/');
  await page.addStyleTag({content: 'html { font-size: 200% !important; }'});

  const enlargedTextOverflow = await page.evaluate(() => (
    document.documentElement.scrollWidth - document.documentElement.clientWidth
  ));
  expect(enlargedTextOverflow).toBeLessThanOrEqual(1);
  await expect(page.getByRole('navigation', {name: /Link del piè di pagina/i})).toBeVisible();
});
