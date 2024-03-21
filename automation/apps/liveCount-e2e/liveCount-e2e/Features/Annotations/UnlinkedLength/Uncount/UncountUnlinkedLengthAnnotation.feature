@UncountUnlinkedLengthAnnotation @ignore
Feature: Uncount Unlinked Length Annotation

@uncountPoints
Scenario: Draw unlinked length annotation with all points uncounted
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style with uncounted points
  Then the estimator validates the unlinked length with all uncounted points via Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@uncountPoints
Scenario: Uncount points in placed unlinked length run by annotation properties
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style
  Then the estimator uncounts one point by annotation properties
  And the estimator validates the unlinked length with uncounted point via the Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @uncountPoints
Scenario: Uncount points in placed unlinked length run by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style
  Then the estimator uncounts one point by default shortcut key
  And the estimator validates the unlinked length with uncounted point via the Annotation Properties Side Panel for <unitOfMeasure>  

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@uncountSegments
Scenario: Uncount segments in placed unlinked length run by annotation properties
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  Then the estimator uncounts one segment via annotation properties
  And the estimator validates the unlinked length with uncounted segment via the Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@uncountSegments
Scenario: Uncount segments in placed unlinked length run by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  Then estimator uncounts one segment by default shortcut key
  And the estimator validates the unlinked length with uncounted segment via the Annotation Properties Side Panel for <unitOfMeasure>  

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
