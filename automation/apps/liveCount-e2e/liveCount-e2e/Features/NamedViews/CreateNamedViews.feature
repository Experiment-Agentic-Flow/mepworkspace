@NamedViews @ignore
Feature: Create Named Views

@createNamedView
Scenario: Create a named view and verify
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator launches takeoff
  And the estimator creates a named view
  Then the estimator validates the named view is added to the side panel list 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@retrieveNamedViewSameDrawing
Scenario: Create a named view and retirieve on same drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style
  And the estimator creates a named view
  And the estimator sets canvas view to Fit to Window
  Then the estimator clicks on the saved named view
  And the estimator selects the annotation
  And the estimator validates the unlinked five point manual count group on default layer and style via the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@retrieveNamedViewDifferentDrawing
Scenario: Create a named view and retirieve on different drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style
  And the estimator creates a named view
  Then the estimator switches to drawing two and retrieves the saved view
  And the estimator selects the annotation
  And the estimator validates the unlinked five point manual count group on default layer and style via the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@createDuplicateNamedView
Scenario: Create a duplicate name view and verify messaging
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator launches takeoff
  And the estimator creates a named view
  Then the estimator creates a duplicate named view
  And the estimator validates the named view warning message

        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
