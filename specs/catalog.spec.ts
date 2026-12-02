import { test, expect } from '../support/fixtures';

test.describe('Product catalog', () => {
  test.beforeEach(async ({ home }) => {
    await home.open();
  });

  test('home page lists products with names and prices @smoke', async ({ home }) => {
    await expect(home.productCards).not.toHaveCount(0);
    const prices = await home.visiblePrices();
    expect(prices.every((p) => p > 0)).toBe(true);
  });

  test('search shows only matching products @smoke', async ({ home }) => {
    await home.search('pliers');

    await expect(home.searchCaption).toContainText('pliers');
    const names = await home.visibleProductNames();
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n.toLowerCase()).toContain('pliers');
  });

  test('UI search results match the API (UI ↔ API consistency) @regression', async ({ home, api }) => {
    const term = 'hammer';
    const fromApi = (await api.searchProducts(term)).map((p) => p.name).sort();

    await home.search(term);

    expect((await home.visibleProductNames()).sort()).toEqual(fromApi);
  });

  test('search with no matches shows an empty state @regression', async ({ home }) => {
    await home.search('zzz-no-such-tool-zzz');
    await expect(home.noResults).toBeVisible();
    await expect(home.productCards).toHaveCount(0);
  });

  const sorts = [
    { option: 'price,asc', label: 'price low → high', cmp: (a: number, b: number) => a - b },
    { option: 'price,desc', label: 'price high → low', cmp: (a: number, b: number) => b - a },
  ] as const;

  for (const { option, label, cmp } of sorts) {
    test(`sort by ${label} orders the grid @regression`, async ({ home }) => {
      await home.sortBy(option);
      const prices = await home.visiblePrices();
      expect(prices).toEqual([...prices].sort(cmp));
    });
  }

  test('sort by name A → Z orders the grid @regression', async ({ home }) => {
    await home.sortBy('name,asc');
    const names = await home.visibleProductNames();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  test('category filter shows only that category @regression', async ({ home, page }) => {
    await home.filterByCategory('Hammer');

    const names = await home.visibleProductNames();
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n.toLowerCase()).toContain('hammer');
    await expect(page.getByRole('checkbox', { name: 'Hammer', exact: true })).toBeChecked();
  });

  test('opening a product shows its details @smoke', async ({ home, product, api }) => {
    const expected = await api.findBuyableProduct();

    await home.openProduct(expected.name);

    await expect(product.name).toHaveText(expected.name);
    expect(await product.price()).toBe(expected.price);
    await expect(product.addToCartButton).toBeEnabled();
  });
});
