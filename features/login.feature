@web @auth
Feature: Sign-in
  As a shopper
  I want to sign in to the store
  So that I can browse and buy products

  Background:
    Given I am on the login page

  @smoke
  Scenario: Standard user signs in
    When I sign in as "standard_user"
    Then I should see the "Products" page
    And I should see 6 products

  @regression
  Scenario Outline: Sign-in is rejected for "<username>"
    When I sign in as "<username>" with password "<password>"
    Then I should see the error "<error>"

    Examples:
      | username        | password     | error                                                                     |
      | locked_out_user | secret_sauce | Epic sadface: Sorry, this user has been locked out.                       |
      | standard_user   | wrong        | Epic sadface: Username and password do not match any user in this service |
      | nobody          | secret_sauce | Epic sadface: Username and password do not match any user in this service |

  @regression
  Scenario: Signed-in user logs out
    When I sign in as "standard_user"
    And I log out
    Then I should be back on the login page
