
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
    When the cost library administrator initiates the creation of a new item
    When enters <itemCode> as the item code
    When enters <itemDescription> as the item description
    When selects <costType> as the cost type
    When selects <unitOfMeasure> as the unit of measure
    When selects a valid formula from the <Formula> dropdown
    When toggles the Taxable checkbox to <taxableStatus>
    When populates the Costs tab with the following data:
      | Productivity   | Rate   |
      | <productivity> | <rate> |
    When wbs fields are selected
       | Division                | Major Section     | Minor Section       |
       | 01 GENERAL REQUIREMENTS | 0101 REQUIREMENTS | 01210010 ALLOWANCES |
    When the image "<imagePath>" is uploaded
    Then the item is persisted with the configured properties
   
    Examples:
    | regionIndustry | itemCode | itemDescription | costType | unitOfMeasure | Formula                 | taxableStatus | productivity | rate | imagePath                 |
    | ECUIPrimary    | 111      | Carpet          | Labor    | acre          | Area of length x Height | yes           | 5            | 4    | TestData/Images/apple.jpg |

    
  Scenario: Delete a Cost Library
    Given the estimator for <regionIndustry> has logged in
    When clicking a cost library delete button
    When entering the delete word
    Then the cost library name is not displayed

    Examples:
    | regionIndustry |
    | ECUIPrimary    |


  Scenario: Delete an Item from Cost Library 
    Given the estimator for <regionIndustry> has logged in
    When the user selects the item to delete
    Then the item is removed from the cost library

    Examples:  
    | regionIndustry |
    | ECUIPrimary    |

  Scenario: Duplicate an Item from Cost Library
    Given the estimator for <regionIndustry> has logged in
    When the user selects the item to duplicate
    When the user enters a new <itemCode>
    Then the item is duplicated in the cost library

   Examples: 
    | regionIndustry | itemCode |
    | ECUIPrimary    | 111      |
