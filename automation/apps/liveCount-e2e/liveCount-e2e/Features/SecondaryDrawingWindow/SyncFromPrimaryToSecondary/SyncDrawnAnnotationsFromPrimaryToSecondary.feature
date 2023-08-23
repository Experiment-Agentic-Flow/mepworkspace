@ignore 
@SecondaryDrawingWindow
Feature: Sync Annotations Drawing on Primary To Secondary Drawing Window

@ignore @secondaryDrawingWindowPrimaryToSecondarySync
Scenario: Draw Rectangular Workspace on Primary Window and Sync to Secondary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  Then the estimator validates the context menu is shown on detached window for synced annotation
  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowPrimaryToSecondarySync
Scenario: Draw Polygon Workspace on Primary Window and Sync to Secondary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon workspace with default name and scale on default layer with default style
  And the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  Then the estimator validates the context menu is shown on detached window for synced annotation
  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowPrimaryToSecondarySync
Scenario: Draw Unlinked Area on Primary Window and Sync to Secondary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws an unlinked area annotation on default layer with default style
  And the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  Then the estimator validates the context menu is shown on detached window for synced annotation
  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowPrimaryToSecondarySync
Scenario: Draw Rectangle on Primary Window and Sync to Secondary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangle annotation on default layer with default style
  And the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  Then the estimator validates the context menu is shown on detached window for synced annotation
  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowPrimaryToSecondarySync
Scenario: Draw Dimension on Primary Window and Sync to Secondary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a dimension annotation on default layer with default style
  And the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  Then the estimator validates the context menu is shown on detached window for synced annotation
  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowPrimaryToSecondarySync
Scenario: Draw Unlinked Length on Primary Window and Sync to Secondary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  Then the estimator validates the context menu is shown on detached window for synced annotation
  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowPrimaryToSecondarySync
Scenario: Draw Unlinked Manual Count on Primary Window and Sync to Secondary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style
  And the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  Then the estimator validates the context menu is shown on detached window for synced annotation
  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowPrimaryToSecondarySync
Scenario: Draw Polygon on Primary Window and Sync to Secondary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon annotation on default layer with default style
  And the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  Then the estimator validates the context menu is shown on detached window for synced annotation
  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowPrimaryToSecondarySync
Scenario: Draw Note on Primary Window and Sync to Secondary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a note annotation on default layer with default style
  And the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  Then the estimator validates the context menu is shown on detached window for synced annotation
  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowPrimaryToSecondarySync
Scenario: Draw Line Highlighter on Primary Window and Sync to Secondary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a line highlighter annotation on default layer with default style
  And the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  Then the estimator validates the context menu is shown on detached window for synced annotation
  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowPrimaryToSecondarySync
Scenario: Draw Freehand Highlighter on Primary Window and Sync to Secondary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a freehand highlighter annotation on default layer with default style
  And the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  Then the estimator validates the context menu is shown on detached window for synced annotation
  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @secondaryDrawingWindowPrimaryToSecondarySync
Scenario: Draw Circle on Primary Window and Sync to Secondary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a circle annotation on default layer with default style
  And the estimator launches a secondary drawing window from the canvas drawing dropdown
  And the estimator switches focus to secondary drawing window
  Then the estimator validates the context menu is shown on detached window for synced annotation
  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
