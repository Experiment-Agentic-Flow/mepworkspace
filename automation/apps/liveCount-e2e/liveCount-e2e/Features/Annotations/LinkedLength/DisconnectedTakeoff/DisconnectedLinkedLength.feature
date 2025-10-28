#@DisconnectedLinkedLengthAnnotation @ignore
#Feature:Disconnected Linked Length Annotation
#
#@linkedLengthDisconnected
#Scenario: Draw disconnected linked length annotation 
#  Given the estimator for <regionIndustry> has logged in
#  And the estimator creates a new <unitOfMeasure> job
#  And the estimator uploads the drawing and set <unitOfMeasure> scale
#  When the estimator draws a disconnected two segment linked length annotation on default layer with default style
#  And the estimator selects the annotation
#  Then the estimator validates the disconnected linked length Annotation Properties Side Panel for '<unitOfMeasure>'
#
#      Examples: 
#    | regionIndustry | unitOfMeasure                | 
#    | LcSelenium     | Imperial (feet, inches)      | 
#    | LcSelenium     | Metric (centimeters, meters) |
