@web @cart
Feature: Shopping cart
  As a signed-in customer
  I want to add tools to my cart
  So that I can buy several items at once

  Background:
    Given I am signed in as "customer"

  @smoke
  Scenario: Adding a product updates the cart badge
    Given I am viewing a product that is in stock
    When I add it to the cart
    Then I should see the confirmation "Product added to shopping cart"
    And the cart badge should show 1

  @regression
  Scenario: Cart totals reflect the quantity
    Given I am viewing a product that is in stock
    When I set the quantity to 3
    And I add it to the cart
    And I open the cart
    Then the cart should contain 1 product line with quantity 3
    And the cart total should equal 3 times the product price
