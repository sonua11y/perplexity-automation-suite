Feature: Perplexity AI search and citations

  Scenario: Guest or logged-in user submits a query and receives cited sources
    Given I am on the Perplexity AI home page
    When I ask "What is the HTTP status code for Not Found?"
    Then I should see a non-empty answer mentioning "404"
    And at least 1 external citation link should be present

  Scenario: User asks a follow-up question in the same thread
    Given I am on the Perplexity AI home page
    When I ask "What is the capital of France?"
    And I ask a follow-up question "What river runs through it?"
    Then I should see a non-empty answer mentioning "Seine"

  Scenario Outline: Data-driven factual queries return expected keywords
    Given I am on the Perplexity AI home page
    When I ask "<question>"
    Then I should see a non-empty answer mentioning "<keyword>"

    Examples:
      | question                                  | keyword |
      | What does HTTP stand for?                 | Hypertext |
      | Which planet is known as the Red Planet?  | Mars    |

  Scenario: Starting a new thread resets the conversation input
    Given I am on the Perplexity AI home page
    When I ask "Give me one fact about Playwright testing"
    And I start a new thread
    Then the prompt input should be empty and ready

  @api
  Scenario: Authenticated session API returns valid user data
    When I send a GET request to the Perplexity session API
    Then the API response status should be 200
    And the API response should contain valid session JSON