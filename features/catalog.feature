@web @catalog
Feature: Product catalog
  As a shopper
  I want to search, filter, and sort tools
  So that I can quickly find what I need

  Background:
    Given I am on the Toolshop home page

  @smoke
  Scenario Outline: Searching for "<term>" shows only matching products
    When I search for "<term>"
    Then every product shown should contain "<term>" in its name
    And the results should match the products API search for "<term>"

    Examples:
      | term   |
      | pliers |
      | hammer |

  @regression
  Scenario: Searching for something that doesn't exist shows an empty state
    When I search for "zzz-no-such-tool-zzz"
    Then I should see the "no products found" message

  @regression
  Scenario Outline: Sorting by "<sort>" orders the grid by <field> <direction>
    When I sort products by "<sort>"
    Then the products should be ordered by <field> <direction>

    Examples:
      | sort       | field | direction  |
      | price,asc  | price | ascending  |
      | price,desc | price | descending |
      | name,asc   | name  | ascending  |

  @regression
  Scenario: Filtering by category
    When I filter by the "Hammer" category
    Then every product shown should contain "hammer" in its name
