@LengthAnnotation
Feature: Unlinked Length Annotation Create and Modify

@basicUnlinkedLengthDraw
Scenario: Draw a 1 segment unlinked length annotation using default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws one segment unlinked length annotation on default layer with default style 
  And the estimator selects the annotation
  Then the estimator validates the unlinked one segment length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicUnlinkedLengthDraw
Scenario: Draw a 3 segment unlinked length annotation using default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator selects the annotation
  Then the estimator validates the unlinked three segment length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicUnlinkedLengthDraw
Scenario: Draw a 1 segment unlinked length annotation using custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a one segment unlinked length annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the unlinked one segment length drawn on custom layer and style on the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicUnlinkedLengthDraw
Scenario: Draw a 3 segment unlinked length annotation using custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a three segment unlinked length annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the unlinked three segment length drawn on custom layer and style on the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @lengthAnnotationDrawPolarMode
Scenario: Draw length annotation with active polar mode using default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  And the estimator sets polarAngle and activates it on canvas
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator selects the annotation
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |  

 @unlinkedLengthUndoContextMenu
Scenario: Undo active unlinked length draw operation by context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style and remains in active draw
  And the estimator performs undo of last placed point by context menu
  Then the estimator validates the unlinked length with undo performed by undo via Annotation Properties Side Panel for <unitOfMeasure>  
  
      Examples:
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 

@unlinkedLengthUndoShortCutKey
Scenario: Undo active unlinked length draw operation by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style and remains in active draw
  And the estimator performs undo of last placed point by shortcut key
  Then the estimator validates the unlinked length with undo performed by undo via Annotation Properties Side Panel for <unitOfMeasure>  
  
      Examples:
    | regionIndustry | unitOfMeasure                |  
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 

@ignore @UpdateLayerStyle
Scenario: Update Layer and Style for placed length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws one segment unlinked length annotation on default layer with default style 
  And the estimator updates layerName and styleName
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |  

@movePoint
Scenario: Move placed unlinked length annotation with default style and layer by point
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style
  And the estimator moves the annotation to a new location by its <point>
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure> and <point>

      Examples: 
    | regionIndustry | unitOfMeasure                | point    |
    | LcSelenium     | Imperial (feet, inches)      | start    |
    | LcSelenium     | Imperial (feet, inches)      | interior |
    | LcSelenium     | Imperial (feet, inches)      | end      |
    | LcSelenium     | Metric (centimeters, meters) | start    |
    | LcSelenium     | Metric (centimeters, meters) | interior |
    | LcSelenium     | Metric (centimeters, meters) | end      |

@movePoint
Scenario: Move placed unlinked length annotation with custom style and custom layer by point
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a three segment unlinked length annotation on custom layer with custom style  
  And the estimator moves the annotation to a new location by its <point>
  Then the estimator validates the unlinked length drawn on custom layer and style via Annotation Properties Side Panel for <unitOfMeasure> and <point>
  And the estimator deletes the custom style

      Examples: 
    | regionIndustry | unitOfMeasure                | point    |
    | LcSelenium     | Imperial (feet, inches)      | start    |
    | LcSelenium     | Imperial (feet, inches)      | interior |
    | LcSelenium     | Imperial (feet, inches)      | end      |
    | LcSelenium     | Metric (centimeters, meters) | start    |
    | LcSelenium     | Metric (centimeters, meters) | interior |
    | LcSelenium     | Metric (centimeters, meters) | end      |

@unlinkedLengthAddersModeContextMenu
Scenario: Draw unlinked length annotation with adder vertical length by context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style with <adderValue> by context menu
  Then the estimator validates the unlinked length with adders via Annotation Properties Side Panel for <unitOfMeasure> 

        Examples: 
    | regionIndustry | unitOfMeasure                | adderValue |
    | LcSelenium     | Imperial (feet, inches)      | 10.5       |
    | LcSelenium     | Metric (centimeters, meters) | 33.33      |

@unlinkedLengthAddersModeShortcutKey
Scenario: Draw unlinked length annotation with adder vertical length by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style with <adderValue> by shortcut key
  Then the estimator validates the unlinked length with adders via Annotation Properties Side Panel for <unitOfMeasure>

        Examples: 
    | regionIndustry | unitOfMeasure                | adderValue |
    | LcSelenium     | Imperial (feet, inches)      | 10.5       |
    | LcSelenium     | Metric (centimeters, meters) | 33.33      |

@ignore @updateVerticalAdderUnlinkedLength
Scenario: Update vertical adder length value for placed unlinked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style
  And the estimator activates adders mode by shortcut key when in run 
  And the estimator applies <adderValue>
  Then the estimator applies a new vertical adder value in the Annotation Properties Side Panel 
  And the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>

        Examples: 
    | regionIndustry | unitOfMeasure                | adderValue |
    | LcSelenium     | Imperial (feet, inches)      | 10.5       |
    | LcSelenium     | Metric (centimeters, meters) | 50.55      |

 @unlinkedLengthElevationModeContextMenu
Scenario: Draw unlinked length annotation with elevation vertical length by context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style with <elevationValue> by the context menu
  Then the estimator validates the unlinked length with elevation via Annotation Properties Side Panel for <unitOfMeasure> 

        Examples: 
    | regionIndustry | unitOfMeasure                | elevationValue |
    | LcSelenium     | Imperial (feet, inches)      | 20.05          |
    | LcSelenium     | Metric (centimeters, meters) | -30.33         |

 @unlinkedLengthElevationModeContextShortCutKey
Scenario: Draw unlinked length annotation with elevation vertical length by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style with <elevationValue> by the shortcut key
  Then the estimator validates the unlinked length with elevation via Annotation Properties Side Panel for <unitOfMeasure> 

        Examples: 
    | regionIndustry | unitOfMeasure                | elevationValue |
    | LcSelenium     | Imperial (feet, inches)      | 20.05          |
    | LcSelenium     | Metric (centimeters, meters) | -30.33         |

 @ignore @updateVerticalAdderUnlinkedLength
Scenario: Update vertical elevation length value for placed unlinked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style
  And the estimator activates elevation mode by shortcut key when in run 
  And the estimator applies <elevationValue>
  Then the estimator applies a new vertical adder value in the Annotation Properties Side Panel 
  And the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>

        Examples: 
    | regionIndustry | unitOfMeasure                | elevationValue |
    | LcSelenium     | Imperial (feet, inches)      | 10.5       |
    | LcSelenium     | Metric (centimeters, meters) | 50.55      |

 @ignore @unlinkedLengthDisconnected
Scenario: Draw disconnected unlinked length annotation 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style
  And the estimator activates disconnected takeoff when in run
  And the estimator continues the run with two disconnected segments
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |  

@ignore @uncountPoints
Scenario: Draw unlinked length annotation with uncounted points
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style
  And the estimator activates uncounted mode when in run
  And the estimator contines the run with two uncounted points
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @uncountPoints
Scenario: Uncount points in placed unlinked length run by annotation properties
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style
  Then the estimator ncounts 2 points by annotation properties
  And the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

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

@ignore @recountPoints
Scenario: Re-count uncounted points in placed unlinked length run by annotation properties
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style
  Then the estimator uncounts 2 points by shortcut key
  And the estimator recounts 2 points via annotation properties
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @recountPoints
Scenario: Re-count uncounted points in placed unlinked length run by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style
  Then the estimator uncounts 2 points by annotation properties 
  And the estimator recounts 2 points via shortcut key
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @uncountSegments
Scenario: Uncount segments in placed unlinked length run by annotation properties
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  Then the estimator uncounts 1 segment by annotation properties
  And the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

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

@ignore @RecountSegments
Scenario: Re-count uncounted segments in placed unlinked length run by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  Then the estimator uncounts 1 segment  by annotation properties
  And the estimator recounts 1 segment by shortcut key
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @RecountSegments
Scenario: Re-count uncounted segments in placed unlinked length run by annotation properties
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  Then the estimator uncounts 1 segment  by shortcut key 
  And the estimator recounts 1 segment by annotation properties
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@addToRun
Scenario: Draw length annotation by Add to Run using context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator activates add to run by context menu
  And the estimator draws additional segment
  Then the estimator validates the Annotation Properties Side Panel for <unitOfMeasure> unlinked length increased by add to run 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@addToRun
Scenario: Draw length annotation by Add to Run using shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator activates add to run by shortcut key
  And the estimator draws additional segment
  Then the estimator validates the Annotation Properties Side Panel for <unitOfMeasure> unlinked length increased by add to run 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @addToRun
Scenario: Cancel Add to Run unlinked length draw by undo
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style  
  And the estimator activates add to run by context menu
  And the estimator draws additional 2 segments
  Then the estimator cancels the add to run by undo
  And the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @addToRun
Scenario: Cancel Add to Run unlinked length draw by annotation toolbar
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style  
  And the estimator activates add to run by context menu
  And the estimator draws additional 2 segments
  Then the estimator cancels the add to run by annotation toolbar
  And the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @addToRun
Scenario: Cancel Add to Run unlinked length draw by drawing change
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style   
  And the estimator activates add to run by context menu
  And the estimator draws additional 2 segments
  Then the estimator cancels the add to run by drawing change
  And the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@insertPoint
Scenario: Insert points to an existing unlinked length run
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style  
  Then the estimator inserts point to placed length run
  And the estimator validates the unlinked length with inserted point by the Annotation Properties Side Panel for <unitOfMeasure>  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@splitLength
Scenario: Split an existing unlinked length run on point
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style  
  Then the estimator splits the run on interior point
  And the estimator validates the first unlinked length created by split on interior point via Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator validates the second unlinked length created by split on interior point via Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@splitLength
Scenario: Split an existing unlinked length run on segment
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style  
  Then the estimator splits the run on segment
  And the estimator validates the first unlinked length created by split on segment via the Annotation Properties Side Panel <unitOfMeasure>
  And the estimator validates the second unlinked length created by split on segment via the Annotation Properties Side Panel <unitOfMeasure>  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @splitLength
Scenario: Cancel the split an existing linked length run
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style  
  Then the estimator launches split mode
  And the estimator cancels the split operation
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@mergeLength 
Scenario: Merge placed unlinked length annotations
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws two separate unlinked length runs on default layer with default style 
  Then the estimator merges the two separate unlinked length annotation groups
  And the estimator validates the merged unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @mergeLength @invalidMerge
Scenario: Merge placed unlinked length annotation to unlinked manual counted point
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws one segment unlinked length annotation on default layer with default style
  And the estimator draws a manual counted point
  Then the estimator merges the two separate annotation groups
  And the estimator validates the toaster message
  
       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@mergeLength @invalidMerge
Scenario: Merge placed unlinked length annotation into itself
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws one segment unlinked length annotation on default layer with default style
  Then the estimator merges the length annotation into itself
  And the estimator validates the toaster message
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@mergeLength @cancelMerge
Scenario: Cancel Unlinked lenth run merge
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws two separate unlinked length runs on default layer with default style 
  Then the estimator launches then cancels annotation merge
  And the estimator validates the first unlinked length via the Annotation Properties Side Panel for <unitOfMeasure>  
  And the estimator validates the second unlinked length via the Annotation Properties Side Panel for <unitOfMeasure>  
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@copyPaste
Scenario: Copy paste unlinked length annotation on same drawing 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator copy and pastes the annotation on the same drawing by context menu
  Then the estimator validates the unlinked three segment length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @copyPaste
Scenario: Copy paste unlinked length annotation on different drawing with scale
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator copy and pastes the annotation on a different drawing by shortcut key
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @deletePoint
Scenario: Delete points in unlinked length run by context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator deletes 1 point by context menu
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @deletePoint
Scenario: Delete points in unlinked length run by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator deletes 1 point by shortcut key
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @deleteAnnotationGroup
Scenario: Delete unlinked length annotation group
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator deletes the annotation group
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @linkUnlinkedAnnotation
Scenario: Link an unlinked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And  the estimator links the sernlinked annotation to estimating
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
