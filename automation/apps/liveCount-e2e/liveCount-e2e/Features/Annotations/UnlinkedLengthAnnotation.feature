@LengthAnnotation
Feature: Unlinked Length Annotation Create and Modify

@basicUnlinkedLengthDraw
Scenario: Draw a 1 segment unlinked length annotation using default layer and style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw one segment unlinked length annotation on default layer with default style 
  And I select the annotation
  Then I validate the unlinked one segment length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicUnlinkedLengthDraw
Scenario: Draw a 3 segment unlinked length annotation using default layer and style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style 
  And I select the annotation
  Then I validate the unlinked three segment length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @basicUnlinkedLengthDraw
Scenario: Draw a 1 segment unlinked length annotation using custom layer and style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a one segment unlinked length annotation on custom layer with custom style 
  And I select the annotation
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @basicUnlinkedLengthDraw
Scenario: Draw a 3 segment unlinked length annotation using custom layer and style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a three segment unlinked length annotation on custom layer with custom style 
  And I select the annotation
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @lengthAnnotationDrawPolarMode
Scenario: Draw length annotation with active polar mode using default layer and style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  And I set polarAngle and activate it on canvas
  When I draw three segment unlinked length annotation on default layer with default style
  And I select the annotation
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |  

 @ignore @unlinkedLengthUndoContextMenu
Scenario: Undo active unlinked length draw operation by context menu
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a three segment unlinked length annotation on default layer with default style and remain in active draw
  And I perform <countOfUndo> by context menu
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 
  
      Examples:
    | regionIndustry | unitOfMeasure                | countOfUndo | 
    | LcSelenium     | Imperial (feet, inches)      | 2           | 
    | LcSelenium     | Metric (centimeters, meters) | 4           |  

@ignore @unlinkedLengthUndoShortCutKey
Scenario: Undo active unlinked length draw operation by shortcut key
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a three segment unlinked length annotation on custom layer with custom style and remain in active draw
  And I perform undo by shortcut key
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 
  
      Examples:
    | regionIndustry | unitOfMeasure                | countOfUndo | 
    | LcSelenium     | Imperial (feet, inches)      | 1           | 
    | LcSelenium     | Metric (centimeters, meters) | 3           |

@ignore @UpdateLayerStyle
Scenario: Update Layer and Style for placed length annotation
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw one segment unlinked length annotation on default layer with default style 
  And I update layerName and styleName
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |  


@ignore @movePoint
Scenario: Move placed unlinked length annotation with default style and layer by point
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
 When I draw three segment unlinked length annotation on default layer with default style
  And I move the annotation to a new location by its <point>
  And I leave and return to the canvas
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | point    |
    | LcSelenium     | Imperial (feet, inches)      | start    |
    | LcSelenium     | Imperial (feet, inches)      | interior |
    | LcSelenium     | Imperial (feet, inches)      | end      |
    | LcSelenium     | Metric (centimeters, meters) | start    |
    | LcSelenium     | Metric (centimeters, meters) | interior |
    | LcSelenium     | Metric (centimeters, meters) | end      |

@ignore @movePoint
Scenario: Move placed unlinked length annotation with custom style and custom layer by point
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on custom layer with custom style  
  And I move the annotation to a new location by its <point>
  And I leave and return to the canvas
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | point    |
    | LcSelenium     | Imperial (feet, inches)      | start    |
    | LcSelenium     | Imperial (feet, inches)      | interior |
    | LcSelenium     | Imperial (feet, inches)      | end      |
    | LcSelenium     | Metric (centimeters, meters) | start    |
    | LcSelenium     | Metric (centimeters, meters) | interior |
    | LcSelenium     | Metric (centimeters, meters) | end      |

@ignore @unlinkedLengthAddersModeContextMenu
Scenario: Draw length annotation with adder vertical length
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  And I activate adders mode by context menu when in run 
  And I apply <adderValue>
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

        Examples: 
    | regionIndustry | unitOfMeasure                | adderValue |
    | LcSelenium     | Imperial (feet, inches)      | 0.5        |
    | LcSelenium     | Imperial (feet, inches)      | 10.5       |
    | LcSelenium     | Imperial (feet, inches)      | 50.55      |
    | LcSelenium     | Metric (centimeters, meters) | 5          |
    | LcSelenium     | Metric (centimeters, meters) | 50.55      |
    | LcSelenium     | Metric (centimeters, meters) | 33.33      |

@ignore @unlinkedLengthAddersModeShortcutKey
Scenario: Draw unlinked length annotation with adder vertical length
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  And I activate adders mode by shortcut key when in run 
  And I apply <adderValue>
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

        Examples: 
    | regionIndustry | unitOfMeasure                | adderValue |
    | LcSelenium     | Imperial (feet, inches)      | 0.5        |
    | LcSelenium     | Imperial (feet, inches)      | 10.5       |
    | LcSelenium     | Imperial (feet, inches)      | 50.55      |
    | LcSelenium     | Metric (centimeters, meters) | 5          |
    | LcSelenium     | Metric (centimeters, meters) | 50.55      |
    | LcSelenium     | Metric (centimeters, meters) | 33.33      |

@ignore @updateVerticalAdderUnlinkedLength
Scenario: Update vertical adder length value for placed unlinked length annotation
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  And I activate adders mode by shortcut key when in run 
  And I apply <adderValue>
  Then I apply a new vertical adder value in the Annotation Properties Side Panel 
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

        Examples: 
    | regionIndustry | unitOfMeasure                | adderValue |
    | LcSelenium     | Imperial (feet, inches)      | 10.5       |
    | LcSelenium     | Metric (centimeters, meters) | 50.55      |

 @ignore @unlinkedLengthDisconnected
Scenario: Draw disconnected length annotation 
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  And I activate disconnected takeoff when in run
  And I continue the run with two disconnected segments
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |  

@ignore @uncountPoints
Scenario: Draw length annotation with uncounted points
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  And I activate uncounted mode when in run
  And I contine the run with two uncounted points
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @uncountPoints
Scenario: Uncount points in placed length run by annotation properties
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  Then I uncount 2 points by annotation properties
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @uncountPoints
Scenario: Uncount points in placed length run by shortcut key
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  Then I uncount 2 points by shortcut key
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |


@ignore @recountPoints
Scenario: Re-count uncounted points in placed length run by annotation properties
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  Then I uncount 2 points by shortcut key
  And I recount 2 points via annotation properties
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @recountPoints
Scenario: Re-count uncounted points in placed length run by shortcut key
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  Then I uncount 2 points by annotation properties 
  And I recount 2 points via shortcut key
   Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |


@ignore @uncountSegments
Scenario: Uncount segments in placed length run by annotation properties
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style 
  Then I uncount 1 segment by annotation properties
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |


@ignore @uncountSegments
Scenario: Uncount segments in placed length run by shortcut key
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style 
  Then I uncount 1 segment by shortcut key
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @RecountSegments
Scenario: Re-count uncounted segments in placed length run by shortcut key
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style 
  Then I uncount 1 segment  by annotation properties
  And I recount 1 segment by shortcut key
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @RecountSegments
Scenario: Re-count uncounted segments in placed length run by annotation properties
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style 
  Then I uncount 1 segment  by shortcut key 
  And I recount 1 segment by annotation properties
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @addToRun
Scenario: Draw length annotation by Add to Run using context menu
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style 
  And I activate add to run by context menu
  And I draw additional 2 segments
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @addToRun
Scenario: Draw length annotation by Add to Run using shortcut key
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style 
  And I activate add to run by shortcut key
  And I draw additional 2 segments
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @addToRun
Scenario: Cancel Add to Run length draw by undo
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style 
  And I activate add to run by context menu
  And I draw additional 2 segments
  Then I cancel the add to run by undo
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @addToRun
Scenario: Cancel Add to Run length draw by annotation toolbar
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style 
  And I activate add to run by context menu
  And I draw additional 2 segments
  Then I cancel the add to run by annotation toolbar
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @addToRun
Scenario: Cancel Add to Run length draw by drawing change
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style 
  And I activate add to run by context menu
  And I draw additional 2 segments
  Then I cancel the add to run by drawing change
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @insertPoint
Scenario: Insert points to an existing length run
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style 
  Then I insert 1 point to placed length run
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |


@ignore @splitLength
Scenario: Split an existing unlinked length run on point
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style 
  Then I split the run on interior point
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @splitLength
Scenario: Split an existing unlinked length run on segment
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style 
  Then I split the run on segment
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @splitLength
Scenario: Cancel the split an existing linked length run
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style 
  Then I launch split mode
  And I cancel the split operation
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @mergeLength 
Scenario: Merge placed length annotations
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  When I draw one segment unlinked length annotation on default layer with default style
  Then I merge the two separate annotation groups
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @mergeLength @invalidMerge
Scenario: Merge placed length annotation to unlinked manual counted point
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw one segment unlinked length annotation on default layer with default style
  And I draw a manual counted point
  Then I merge the two separate annotation groups
  And I validate the toaster message
  
       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @mergeLength @invalidMerge
Scenario: Merge placed length annotation into itself
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw one segment unlinked length annotation on default layer with default style
  Then I merge the length annotation into itself
  And I validate the toaster message
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @copyPaste
Scenario: Copy paste unlinked length annotation on same drawing 
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  And I copy and paste the annotation on the same drawing
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @copyPaste
Scenario: Copy paste unlinked length annotation on different drawing with scale
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  And I copy and paste the annotation on a different drawing
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @deletePoint
Scenario: Delete points in length run by context menu
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  And I delete 1 point by context menu
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @deletePoint
Scenario: Delete points in length run by shortcut key
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  And I delete 1 point by shortcut key
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |


@ignore @deleteAnnotationGroup
Scenario: Delete length annotation group
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  And I delete the annotation group
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @deleteAnnotationGroup
Scenario: Link an unlinked length annotation
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw three segment unlinked length annotation on default layer with default style
  And I link the unlinked annotation to estimating
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
