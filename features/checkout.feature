@web @cart @checkout
Feature: Cart and checkout
  As a shopper
  I want to put products in my cart and check out
  So that I can buy them

  Background:
    Given I am signed in

  @smoke
  Scenario: Adding products to the cart
    When I add "Sauce Labs Backpack" to the cart
    And I add "Sauce Labs Bike Light" to the cart
    Then the cart badge should show 2
    And the cart should contain:
      | Sauce Labs Backpack   |
      | Sauce Labs Bike Light |

  @smoke
  Scenario: Completing a purchase
    Given I have "Sauce Labs Backpack" in my cart
    When I check out as "Katrina" "Yatco" with postal code "1226"
    Then the order total should be the item total plus 8% tax
    When I finish the order
    Then I should see "Thank you for your order!"

  @regression
  Scenario Outline: Checkout requires <field>
    Given I have "Sauce Labs Backpack" in my cart
    When I check out as "<first>" "<last>" with postal code "<postal>"
    Then I should see the checkout error "<error>"

    Examples:
      | field       | first   | last  | postal | error                          |
      | first name  |         | Yatco | 1226   | Error: First Name is required  |
      | last name   | Katrina |       | 1226   | Error: Last Name is required   |
      | postal code | Katrina | Yatco |        | Error: Postal Code is required |
