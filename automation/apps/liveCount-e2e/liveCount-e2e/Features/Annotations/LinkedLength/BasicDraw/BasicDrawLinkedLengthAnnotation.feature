@LinkedLengthAnnotation
Feature: Linked Length Annotation Create and Modify

@basicLinkedLengthDraw1Segment
Scenario: Draw a 1 segment linked length annotation using default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws one segment linked length annotation on default layer with default style 
  And the estimator selects the annotation
  Then the estimator validates the linked one segment length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicLinkedLengthDraw3Segment
Scenario: Draw a 3 segment linked length annotation using default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment linked length annotation on default layer with default style 
  And the estimator selects the annotation
  Then the estimator validates the linked three segment length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicUnlinkedLengthDraw @customLayerStyle
Scenario: Draw a 1 segment linked length annotation using custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a one segment linked length annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the linked one segment length drawn on custom layer and style on the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicUnlinkedLengthDraw @customLayerStyle
Scenario: Draw a 3 segment linked length annotation using custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a three segment linked length annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the linked three segment length drawn on custom layer and style on the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @lengthAnnotationDrawPolarMode
Scenario: Draw a linked length annotation with active polar mode using default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  And the estimator sets polarAngle and activates it on canvas
  When the estimator draws three segment linked length annotation on default layer with default style 
  And the estimator selects the annotation
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |  
