@MultiPageUnlinkedLengthAnnotation @ignore
Feature: Multi Page Unlinked Length Annotation

@multiPageLength
Scenario: Draw a multi page unlinked length on defaut layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a multi page unlinked length annotation across two different drawings on default layer with default style
  Then the estimator validates the unlinked multi page length created on Drawing 2 via Annotation Properties Side Panel for <unitOfMeasure>
  And  the estimator validates the unlinked multi page length created on Drawing 1 via Annotation Properties Side Panel for <unitOfMeasure>

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@multiPageLength
Scenario: Draw a multi page unlinked length on custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a multi page unlinked length annotation across two different drawings on custom layer with custom style
  Then the estimator validates the unlinked multi page length with custom Layer and Style created on Drawing 2 via Annotation Properties Side Panel for <unitOfMeasure>
  And  the estimator validates the unlinked multi page length with custom Layer and Style created on Drawing 1 via Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
