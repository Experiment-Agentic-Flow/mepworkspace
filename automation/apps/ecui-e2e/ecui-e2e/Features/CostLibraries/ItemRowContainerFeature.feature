Feature: Cost Library Items


  Scenario Outline: Add a New Cost Library Item with Full Configuration
    Given the estimator for <regionIndustry> has logged in
    When the cost library administrator initiates the creation of a new item
    And enters <itemCode> as the item code
    When enters <itemDescription> as the item description
    And selects <costType> as the cost type
    And selects <unitOfMeasure> as the unit of measure
    And selects a valid formula from the "Formula" dropdown
    And toggles the Taxable checkbox to <taxableStatus>
    And populates the "Costs" tab with the following data:
      | Productivity | Rate |
      | <productivity> | <rate> |
    And adds a new WBS entry with the hierarchy <wbsHierarchy> and <wbsLevels> levels
    And assigns the new item to the <wbsHierarchy> WBS hierarchy
    And enters <memo> as the item memo
    And uploads the image <imagePath> as the item's image
    When the cost library administrator refreshes the Cost Library page
    Then the item <itemCode> is persisted with the configured properties

    Examples:
    | regionIndustry | itemCode | itemDescription | costType | unitOfMeasure | taxableStatus | productivity | rate | wbsHierarchy | wbsLevels | memo      | imagePath                 |
    | ECUIPrimary    | 111      | Carpet          | Labor    | sqft          | enabled       |         5    | 4    | BNi          | 3         | Test memo | TestData/Images/apple.jpg |

      



    
