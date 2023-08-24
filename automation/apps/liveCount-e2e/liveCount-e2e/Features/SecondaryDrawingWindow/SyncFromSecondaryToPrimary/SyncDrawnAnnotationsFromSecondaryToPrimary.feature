@ignore 
@SecondaryDrawingWindow
Feature: Sync Annotations Drawing on Secondary To Primary Drawing Window

@ignore @secondaryDrawingWindowSecondaryToPrimarySync
Scenario: Draw an Unlinked Area on Secondary Window and Sync to Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  And the estimator draws an unlinked area annotation on secondary window using default layer and style
  Then the estimator selects the annotation on the primary drawing window
  And the estimator validates the unlinked area annotation drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator closes the detached drawing window
  
       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowSecondaryToPrimarySync
Scenario: Draw an Unlinked Count on Secondary Window and Sync to Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  And the estimator draws an unlinked count annotation on secondary window using default layer and style
  Then the estimator selects the annotation on the primary drawing window
  And the estimator validates the unlinked five point manual count group on default layer and style via the Annotation Properties Side Panel 
  And the estimator closes the detached drawing window

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowSecondaryToPrimarySync
Scenario: Draw an Unlinked Length on Secondary Window and Sync to Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  And the estimator draws an unlinked length annotation on secondary window using default layer and style
  Then the estimator selects the annotation on the primary drawing window
  And the estimator validates the unlinked three segment length Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator closes the detached drawing window

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowSecondaryToPrimarySync
Scenario: Draw a Polygon on Secondary Window and Sync to Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  And the estimator draws a polygon on secondary window using default layer and style
  Then the estimator selects the annotation on the primary drawing window
  And the estimator validates the polygon annotation drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator closes the detached drawing window

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowSecondaryToPrimarySync
Scenario: Draw a Rectangle on Secondary Window and Sync to Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  And the estimator draws a rectangle on secondary window using default layer and style
  Then the estimator selects the annotation on the primary drawing window
  And the estimator validates the rectangle drawn on default layer and style on the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator closes the detached drawing window

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowSecondaryToPrimarySync
Scenario: Draw a Note on Secondary Window and Sync to Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  And the estimator draws a note on secondary window using default layer and style
  Then the estimator selects the annotation on the primary drawing window
  And the estimator validates the note annotation drawn on default layer and style via the Annotation Properties Side Panel
  And the estimator closes the detached drawing window

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowSecondaryToPrimarySync
Scenario: Draw a Line Highlighter on Secondary Window and Sync to Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  And the estimator draws a line highlighter on secondary window using default layer and style
  Then the estimator selects the annotation on the primary drawing window
  And the estimator validates the line highlighter annotation drawn on default layer and style via the Annotation Properties Side Panel
  And the estimator closes the detached drawing window

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowSecondaryToPrimarySync
Scenario: Draw a Freehand Highlighter on Secondary Window and Sync to Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  And the estimator draws a freehand highlighter on secondary window using default layer and style
  Then the estimator selects the annotation on the primary drawing window
  And the estimator validates the freehand highlighter annotation drawn on default layer and style via the Annotation Properties Side Panel
  And the estimator closes the detached drawing window

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowSecondaryToPrimarySync
Scenario: Draw a Circle on Secondary Window and Sync to Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  And the estimator draws a circle on secondary window using default layer and style
  Then the estimator selects the annotation on the primary drawing window
  Then the estimator validates the circle annotation drawn on default layer and style via the Annotation Properties Side Panel for '<unitOfMeasure>'
  And the estimator closes the detached drawing window

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

