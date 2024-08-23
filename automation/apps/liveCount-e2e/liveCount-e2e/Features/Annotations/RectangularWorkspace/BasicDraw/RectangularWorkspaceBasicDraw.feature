@RectangularWorkspaceAnnotation 
Feature: Basic Draw Rectangular Workspace Annotation

Scenario: Draw a rectangular workspace with default name and scale on default layer and style - Copy Paste Same Drawing and then lock the annotation
  Given the estimator for LcSelenium has logged in
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator updates the rectangle workspace style properties
  Then the estimator copy and pastes the rectangle workspace on the same drawing
  And the estimator locks the rectangular workspace annotation via the context menu

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |

Scenario: Draw a rectangular workspace with custom name and scale on custom layer and style - update Layer Style properties and then copy paste to new drawing 
  Given the estimator for LcSelenium has logged in
  When the estimator draws a rectangular workspace with custom name and scale on custom layer and style
  And the estimator updates the rectangle workspace layer
  Then the estimator copy and pastes the rectangular workspace to a new drawing
  And the estimator deletes the rectangle workspace
  And the estimator deletes the custom style

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |

Scenario: Draw Rectangle Workspace with non-drawing scale and verify annotations drawn within follow its scale
  Given the estimator for LcSelenium has logged in
  When the estimator draws a rectangular workspace with default name and custom scale on default layer with default style
  Then the estimator draws annotations within the custom scaled rectangular workspace
  And the estimator deletes the rectangle workspace and verifies annotation quantities

    Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
  
Scenario: Update scale for existing rectangular workspace and verify quantity update for all annotations contained within workspace
  Given the estimator for LcSelenium has logged in
  When the estimator draws a rectangular workspace on default scale and annotations within workspace
  Then the estimator updates the workspace scale and checks updated quantities for all annotations within the workspace
  And the estimator calibrates the workspace scale and checks updated quantities for all annotations within the workspace

    Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |

Scenario: Resize an existing rectangular workspace with custom scale and verify quantity update for all annotations now contained within workspace
    Given the estimator for LcSelenium has logged in
    When the estimator draws a rectangular workspace with custom scale containing no annotatoins
    Then the estimator draws annotations outside the custom scaled rectangular workspace
    And the estimator resizes the workspace so that all annotations are now contained within the workspace
    And the estimator resizes the workspace so that all annotations are no longer contained within the workspace
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |

#Scenario: Resize an existing rectangular workspace with custom scale and verify quantity update for all annotations no longer contained within workspace
#  Given the estimator for LcSelenium has logged in
#  When the estimator draws a rectangular workspace with default name and custom scale on default layer with default style
#  Then the estimator draws annotations within the custom scaled rectangular workspace
#  And the estimator resizes the workspace so that all annotations are no longer contained within the workspace
#        Examples: 
#    | regionIndustry | unitOfMeasure                | 
#    | LcSelenium     | Metric (centimeters, meters) |


 



