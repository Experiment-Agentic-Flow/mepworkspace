@RectangleAnnotation
Feature: Rectangle Annotation Create and Modify

Scenario: Draw rectangle annotation using default layer and style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a rectangle annotation on default layer with default style
  And I select the annotation
  Then I validate the rectangle Annotation Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |    
  
@ignore
Scenario: Draw rectangle annotation using custom layer and style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a rectangle annotation on custom layer with custom style 
  And I select the annotation
  Then I validate the rectangle Annotation Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 


@ignore
Scenario: Update Layer and Style for placed rectangle annotation
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a rectangle annotation on default layer with default style  
  And I update layerName and styleName
  And I select the annotation
  Then I validate the rectangle Annotation Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |  

@ignore
Scenario: Move placed rectangle annotation 
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a rectangle annotation on default layer with default style
  And I move the annotation to a new location
  And I leave and return to the canvas
  And I select the annotation
  Then I validate the rectangle Annotation Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore
Scenario: Delete placed rectangle annotation drawn via Delete Key
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a rectangle annotation on default layer with default style 
  And I delete the annotation via delete key
  Then I validate the toaster

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) | 
    | LcSelenium     | Imperial (feet, inches)      |


@ignore
Scenario: Delete placed rectangle annotation drawn via context menu 
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a rectangle annotation on default layer with default style 
  And I delete the annotation via context menu
  Then I validate the toaster

      Examples: 
    | regionIndustry | unitOfMeasure                |
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 

@ignore
Scenario: Copy paste rectangle annotation on same drawing with default layer / style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a rectangle annotation on default layer with default style 
  And I copy and paste the annotation on the same drawing
  And I select the annotation
  Then I validate the rectangle Annotation Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 

@ignore
Scenario: Copy paste rectangle annotation on same drawing with custom layer / style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a rectangle annotation on custom layer with custom style 
  And I copy and paste the annotation on the same drawing
  And I select the annotation
  Then I validate the rectangle Annotation Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore
Scenario: Copy paste rectangle annotation on different drawing with default layer / style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a rectangle annotation on default layer with default style 
  And I copy and paste the annotation on a different drawing
  And I select the annotation
  Then I validate the rectangle Annotation Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore
Scenario: Copy paste rectangle annotation on different drawing with custom layer / style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a rectangle annotation on custom layer with custom style 
  And I copy and paste the annotation on a different drawing
  And I select the annotation
  Then I validate the rectangle Annotation Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
