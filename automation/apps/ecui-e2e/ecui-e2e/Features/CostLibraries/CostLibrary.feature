
Feature: Cost Library 

Scenario: Create new cost library
  Given the estimator for <regionIndustry> has logged in
  When  the user clicks the create button in the cost library creation wizard
  Then the cost library is created

   Examples:
    | regionIndustry |
    | ECUIPrimary    |

 Scenario: Add a New Cost Library Item with Full Configuration
    Given the estimator for <regionIndustry> has logged in
    When the estimator creates a cost library item
    Then the item is persisted with the configured properties

    Examples:
    | regionIndustry |
    | ECUIPrimary    |

  Scenario: Delete an Item from Cost Library 
    Given the estimator for <regionIndustry> has logged in
    When the user selects the code of the item to be deleted
    Then the item is removed from the cost library

    Examples:  
    | regionIndustry | 
    | ECUIPrimary    | 

  Scenario: Duplicate an Item from Cost Library
    Given the estimator for <regionIndustry> has logged in
    When the user clicks the item to duplicate 
    Then the item is duplicated in the cost library

   Examples: 
    | regionIndustry |
    | ECUIPrimary    |
