#@InsertPointLinkedLengthAnnotation @ignore
#Feature: Insert Point Linked Length Annotation
#
#@insertPoint
#Scenario: Insert points to an existing linked length run
#  Given the estimator for <regionIndustry> has logged in
#  And the estimator creates a new <unitOfMeasure> job
#  And the estimator uploads the drawing and set <unitOfMeasure> scale
#  When the estimator draws three segment linked length annotation on default layer with default style  
#  Then the estimator inserts point to placed length run
#  And the estimator validates the linked length with inserted point by the Annotation Properties Side Panel for <unitOfMeasure>  
#
#       Examples: 
#    | regionIndustry | unitOfMeasure                | 
#    | LcSelenium     | Imperial (feet, inches)      | 
#    | LcSelenium     | Metric (centimeters, meters) |
