@web @products
Feature: Product list
  As a shopper
  I want to sort products and see their details
  So that I can find what I want to buy

  Background:
    Given I am signed in

  @regression
  Scenario Outline: Sorting by <label>
    When I sort products by "<option>"
    Then the products should be ordered by <field> <direction>

    Examples:
      | option | label            | field | direction  |
      | az     | name A to Z      | name  | ascending  |
      | za     | name Z to A      | name  | descending |
      | lohi   | price low→high   | price | ascending  |
      | hilo   | price high→low   | price | descending |

  @smoke
  Scenario: Product details match the list
    When I open the product "Sauce Labs Fleece Jacket"
    Then the product page should show "Sauce Labs Fleece Jacket" with its list price

  @regression
  Scenario: Every product has its own image
    Then every product should have a unique image
