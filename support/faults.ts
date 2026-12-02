import type { Page, Route } from '@playwright/test';
import { env } from '../config/env';

/**
 * Fault injection for the Lab's "Inject a bug" toggle (INJECT_BUG=true).
 *
 * Intercepts the browser's calls to the Toolshop API and corrupts specific responses, the same idea as
 * service virtualization (WireMock) but in-process. The tests stay unchanged and should catch each defect:
 *
 *  1. Wrong price:   product detail shows a price 10% higher than the catalog API  → product detail test fails
 *  2. Bad search:    search results include a product that doesn't match the term  → search tests fail
 *  3. Broken sort:   product lists come back with the first two items swapped      → sort tests fail
 */
export const injectedFaults = [
  'Product detail price is 10% higher than the catalog',
  'Search results include a non-matching product',
  'Product list ordering is broken (first two items swapped)',
];

type ProductList = { data: Array<Record<string, unknown> & { name: string }> };

const isApiPath = (route: Route, re: RegExp) => re.test(new URL(route.request().url()).pathname);

export async function installFaults(page: Page) {
  // Match the configured API (public, self-hosted, or custom API_URL), not a hard-coded host.
  const apiHost = new URL(env.apiUrl).host;
  await page.route(
    (url) => url.host === apiHost,
    async (route) => {
      // Only corrupt product reads; let everything else through untouched.
      const detail = isApiPath(route, /^\/products\/(?!search$)[^/]+$/);
      const search = isApiPath(route, /^\/products\/search$/);
      const list = isApiPath(route, /^\/products$/);
      if (!detail && !search && !list) return route.fallback();

      const response = await route.fetch();
      if (!response.ok()) return route.fulfill({ response });
      const json = await response.json();

      if (detail) {
        json.price = Math.round(json.price * 1.1 * 100) / 100;
      } else if (search) {
        const body = json as ProductList;
        if (body.data.length > 0) body.data.push({ ...body.data[0], id: 'injected-bug', name: 'Injected Bug Wrench' });
      } else if (list) {
        const body = json as ProductList;
        if (body.data.length > 1) [body.data[0], body.data[1]] = [body.data[1], body.data[0]];
      }

      return route.fulfill({ response, json });
    },
  );
}
