@TakeoffPage @RectangleAnnotation
Feature: Lcc Rectangle annotation

Scenario: Draw Rectangle annotation with default style 
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And the user uploads a <drawing> with <pages> and assign a drawing <scale> by the scale dropdown
  When the user launch canvas and draw a rectangle annotation
  #Then the user validate rectangle annotation properties
  
    Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale      |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1'  | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500    |

#Scenario: Draw Rectangle annotation with custom style 
#  Given the user for <regionIndustry> has logged in
#  And the user creates a new <unitOfMeasure> job
#  And the user uploads a <drawing> with <pages> and assign a drawing <scale>
#  When the user launch canvas and custom style
#  And the user draw a rectangle annotation
# Then the user validate rectangle annotation properties
  
 #   Examples: 
 #   | regionIndustry | unitOfMeasure                | drawing    | pages | scale      |
 #   | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1'  | 
 #   | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500    |
