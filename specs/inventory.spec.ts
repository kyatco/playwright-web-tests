import { test, expect } from '../support/fixtures';

test.describe('Products', () => {
  test('all 6 products are listed with names and prices @smoke', async ({ loggedIn, inventory }) => {
    await expect(inventory.items).toHaveCount(6);
    const prices = await inventory.productPrices();
    expect(prices.every((p) => p > 0)).toBe(true);
    expect(await inventory.productNames()).toContain('Sauce Labs Backpack');
  });

  test('every product has its own image @regression', async ({ loggedIn, inventory }) => {
    const sources = await inventory.images.evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).src));
    expect(sources).toHaveLength(6);
    expect(new Set(sources).size, 'each product image should be unique').toBe(6);
  });

  const sorts = [
    { option: 'az', label: 'name A → Z', check: 'names', cmp: (a: string, b: string) => a.localeCompare(b) },
    { option: 'za', label: 'name Z → A', check: 'names', cmp: (a: string, b: string) => b.localeCompare(a) },
    { option: 'lohi', label: 'price low → high', check: 'prices', cmp: (a: number, b: number) => a - b },
    { option: 'hilo', label: 'price high → low', check: 'prices', cmp: (a: number, b: number) => b - a },
  ] as const;

  for (const { option, label, check, cmp } of sorts) {
    test(`sort by ${label} @regression`, async ({ loggedIn, inventory }) => {
      await inventory.sortBy(option);

      if (check === 'names') {
        const names = await inventory.productNames();
        expect(names).toEqual([...names].sort(cmp as (a: string, b: string) => number));
      } else {
        const prices = await inventory.productPrices();
        expect(prices).toEqual([...prices].sort(cmp as (a: number, b: number) => number));
      }
    });
  }

  test('product details match the list @smoke', async ({ loggedIn, inventory, product }) => {
    const name = 'Sauce Labs Fleece Jacket';
    const price = await inventory.priceOf(name);

    await inventory.openProduct(name);

    await expect(product.name).toHaveText(name);
    expect(await product.priceValue()).toBe(price);
    await expect(product.addButton).toBeVisible();

    await product.backButton.click();
    await expect(inventory.title).toHaveText('Products');
  });
});
