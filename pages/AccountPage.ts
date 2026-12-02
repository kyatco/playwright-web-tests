import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class AccountPage extends BasePage {
  readonly title: Locator;
  readonly navMenuName: Locator;

  constructor(page: Page) {
    super(page);
    this.title = this.byTest('page-title');
    this.navMenuName = this.byTest('nav-menu');
  }
}
