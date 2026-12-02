@web @auth
Feature: Customer sign-in
  As a Toolshop customer
  I want to sign in to my account
  So that I can manage my orders and check out faster

  Background:
    Given I am on the login page

  @smoke
  Scenario: Customer signs in with valid credentials
    When I sign in as "customer"
    Then I should be on the "My account" page
    And the navigation menu should show "Jane Doe"

  @regression
  Scenario Outline: Sign-in is rejected for "<email>" / "<password>"
    When I sign in with email "<email>" and password "<password>"
    Then I should see the login error "Invalid email or password"
    And I should still be on the login page

    Examples:
      | email                                | password       |
      | customer@practicesoftwaretesting.com | wrong-password |
      | nobody@example.com                   | welcome01      |

  @regression
  Scenario: Submitting an empty form shows required-field errors
    When I submit the login form without entering anything
    Then I should see required-field errors for email and password
