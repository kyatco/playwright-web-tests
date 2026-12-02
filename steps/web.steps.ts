import { expect } from '@playwright/test';
import { users } from '../data/users';
import type { SortOption } from '../pages/HomePage';
import { signInViaApi } from '../support/fixtures';
import { Given, When, Then } from './fixtures';

const userByRole = (role: string) => {
  const user = users[role as keyof typeof users];
  if (!user) throw new Error(`Unknown user "${role}". Use one of: ${Object.keys(users).join(', ')}`);
  return user;
};

// ---------- Navigation & auth ----------

Given('I am on the login page', async ({ login }) => {
  await login.open();
});

Given('I am on the Toolshop home page', async ({ home }) => {
  await home.open();
});

Given('I am signed in as {string}', async ({ page, api }, role: string) => {
  await signInViaApi(page, api, userByRole(role));
});

When('I sign in as {string}', async ({ login }, role: string) => {
  await login.login(userByRole(role));
});

When('I sign in with email {string} and password {string}', async ({ login }, email: string, password: string) => {
  await login.login({ email, password });
});

When('I submit the login form without entering anything', async ({ login }) => {
  await login.submit.click();
});

Then('I should be on the {string} page', async ({ account }, title: string) => {
  await expect(account.title).toHaveText(title);
});

Then('the navigation menu should show {string}', async ({ account }, name: string) => {
  await expect(account.navMenuName).toContainText(name);
});

Then('I should see the login error {string}', async ({ login }, message: string) => {
  await expect(login.error).toHaveText(message);
});

Then('I should still be on the login page', async ({ page }) => {
  await expect(page).toHaveURL(/\/auth\/login$/);
});

Then('I should see required-field errors for email and password', async ({ page }) => {
  await expect(page.locator('[data-test="email-error"]')).toBeVisible();
  await expect(page.locator('[data-test="password-error"]')).toBeVisible();
});

// ---------- Catalog ----------

When('I search for {string}', async ({ home }, term: string) => {
  await home.search(term);
});

When('I sort products by {string}', async ({ home }, sort: string) => {
  await home.sortBy(sort as SortOption);
});

When('I filter by the {string} category', async ({ home }, category: string) => {
  await home.filterByCategory(category);
});

Then('every product shown should contain {string} in its name', async ({ home }, term: string) => {
  const names = await home.visibleProductNames();
  expect(names.length, 'at least one product shown').toBeGreaterThan(0);
  for (const n of names) expect(n.toLowerCase()).toContain(term.toLowerCase());
});

Then('the results should match the products API search for {string}', async ({ home, api }, term: string) => {
  const fromApi = (await api.searchProducts(term)).map((p) => p.name).sort();
  expect((await home.visibleProductNames()).sort()).toEqual(fromApi);
});

Then('I should see the "no products found" message', async ({ home }) => {
  await expect(home.noResults).toBeVisible();
  await expect(home.productCards).toHaveCount(0);
});

Then(
  /^the products should be ordered by (price|name) (ascending|descending)$/,
  async ({ home }, field: string, direction: string) => {
    const sign = direction === 'ascending' ? 1 : -1;
    if (field === 'price') {
      const prices = await home.visiblePrices();
      expect(prices).toEqual([...prices].sort((a, b) => sign * (a - b)));
    } else {
      const names = await home.visibleProductNames();
      expect(names).toEqual([...names].sort((a, b) => sign * a.localeCompare(b)));
    }
  },
);

// ---------- Product & cart ----------

Given('I am viewing a product that is in stock', async ({ api, product, ctx }) => {
  ctx.product = await api.findBuyableProduct();
  await product.open(ctx.product.id);
});

When('I set the quantity to {int}', async ({ product }, qty: number) => {
  await product.setQuantity(qty);
});

When('I add it to the cart', async ({ product }) => {
  await product.addToCart();
});

When('I open the cart', async ({ product, checkout }) => {
  await product.openCart();
  await expect(checkout.productTitles.first()).toBeVisible();
});

Then('I should see the confirmation {string}', async ({ product }, message: string) => {
  await expect(product.toast).toContainText(message, { ignoreCase: true });
});

Then('the cart badge should show {int}', async ({ product }, count: number) => {
  await expect(product.cartQuantity).toHaveText(String(count));
});

Then(
  'the cart should contain {int} product line with quantity {int}',
  async ({ checkout, ctx }, lines: number, qty: number) => {
    await expect(checkout.productTitles).toHaveCount(lines);
    await expect(checkout.productTitles.first()).toContainText(ctx.product!.name);
    await expect(checkout.productQuantities.first()).toHaveValue(String(qty));
  },
);

Then('the cart total should equal {int} times the product price', async ({ checkout, ctx }, qty: number) => {
  expect(await checkout.total()).toBeCloseTo(ctx.product!.price * qty, 2);
});
