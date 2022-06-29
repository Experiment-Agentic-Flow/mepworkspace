@LengthAnnotation
Feature: Length Annotation Create and Modify

@basicUnlinkedLengthDraw
Scenario: Draw a 1 segment unlinked length annotation using default layer and style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw one segment unlinked length annotation on default layer with default style 
  And I select the annotation
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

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
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicUnlinkedLengthDraw
Scenario: Draw a 5 segment unlinked length annotation using default layer and style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a 5 segment unlinked length annotation on default layer with default style 
  And I select the annotation
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @basicUnlinkedLengthDraw
Scenario: Draw a 1 segment unlinked length annotation using custom layer and style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a 1 segment unlinked length annotation on custom layer with custom style 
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
  When I draw a 3 segment unlinked length annotation on custom layer with custom style 
  And I select the annotation
  Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @basicUnlinkedLengthDraw
Scenario: Draw a 5 segment unlinked length annotation using custom layer and custom
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a 5 segment unlinked length annotation on custom layer with custom style 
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
  When I draw a 3 segment unlinked length annotation on custom layer with custom style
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
  When I draw a 5 segment unlinked length annotation on default layer with default style and remain in active draw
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
  When I draw a 5 segment unlinked length annotation on custom layer with custom style and remain in active draw
  And I perform <countOfUndo> by shortcut key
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
  When I draw a 1 segment unlinked length annotation on default layer with default style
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
  When I draw a 3 segment unlinked length annotation on default layer with default style  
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
  When I draw a 3 segment unlinked length annotation on custom layer with custom style  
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
  When I draw a 3 segment unlinked length annotation on default layer with default style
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
  When I draw a 3 segment unlinked length annotation on default layer with default style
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
  When I draw a 3 segment unlinked length annotation on default layer with default style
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
  When I draw a 3 segment unlinked length annotation on default layer with default style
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
  When I draw a 5 segment unlinked length annotation on default layer with default style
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
  When I draw a 5 segment unlinked length annotation on default layer with default style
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
  When I draw a 5 segment unlinked length annotation on default layer with default style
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
  When I draw a 5 segment unlinked length annotation on default layer with default style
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
  When I draw a 5 segment unlinked length annotation on default layer with default style
  Then I uncount 2 points by annotation properties 
  And I recount 2 points via shortcut key
   Then I validate the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |


@ignore @uncountSegments
Scenario: Uncount segments in placed length run
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  Then I uncount <numberOfUncountedSegments> by <uncountMethod>
  And I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | numberOfUncountedSegments | uncountMethod        |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 5        | 3                         | annotationProperties |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 5        | 5                         | shortcutKey          |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 5        | 1                         | annotationProperties | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 5        | 2                         | shortcutKey          |

@ignore @uncountSegments
Scenario: Re-count uncounted segments in placed length run
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  Then I uncount <numberOfUncountedSegments> by <uncountMethod>
  And I recount <numberOfUncountedSegments> by <uncountMethod>
  And I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | numberOfUncountedSegments | uncountMethod        |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 5        | 3                         | annotationProperties |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 5        | 5                         | shortcutKey          |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 5        | 1                         | annotationProperties | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 5        | 2                         | shortcutKey          |

@ignore @addToRun
Scenario: Draw length annotation by Add to Run
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  And I activate <addToRunMode>
  And I draw additional <addToRunSegments>
  Then I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | addToRunMode | addToRunSegments |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 2        | contextMenu  | 3                |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 4        | shortcutKey  | 2                |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 3        | contextMenu  | 4                |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 5        | shortcutKey  | 1                |

@ignore @addToRun
Scenario: Cancel Add to Run length draw
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  And I activate <addToRunMode>
  And I draw additional <addToRunSegments>
  Then I cancel the add to rub by <cancelMethod>
  And I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | addToRunMode | addToRunSegments | cancelMethod      |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 2        | contextMenu  | 3                | contextMenu       |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 4        | shortcutKey  | 2                | undo              |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 3        | contextMenu  | 4                | annotationToolbar |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 5        | shortcutKey  | 1                | drawingChange     |

@ignore @insertPoint
Scenario: Insert points to an existing length run
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  Then I insert <countOfPoints> to placed length run
  And I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | countOfPoints |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 2        | 1             |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 4        | 2             |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 3        | 3             |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 5        | 4             |


@ignore @splitLength
Scenario: Split an existing unlinked length run
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  Then I split the run on <splitLocation>
  And I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | splitLocation |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 2        | point         |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 4        | segment       |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 3        | point         |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 5        | point         |

@ignore @splitLength
Scenario: Split an existing linked length run
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  Then I split the run on <splitLocation>
  And I select the side to keep linked to estimating
  And I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | splitLocation |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 2        | point         |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 4        | segment       |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 3        | point         |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 5        | point         |

@ignore @splitLength
Scenario: Cancel the split an existing linked length run
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  Then I split the run on <splitLocation>
  And I cancel the split operation
  And I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation   | segments | splitLocation |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength | 2        | point         |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength | 4        | segment       |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength | 3        | point         |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength | 5        | point         |

@ignore @splitLength @verticalLength
Scenario: Split an existing length run on vertical point
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  And I activate <verticalLengthMode> by <activationMethod> when in run 
  And I apply <verticalValue>
  Then I split the run on <splitLocation>
  And I validate the Annotation Properties Side Panel

    Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | verticalLengthMode | verticalValue | activationMethod | splitLocation |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 3        | Adders             | 10            | contextMenu      | point         |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 5        | Elevation          | 100.50        | shortcutKey      | point         |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 2        | Adders             | 5             | shortcutKey      | point         |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 3        | Elevation          | 50.55         | contextMenu      | point         | 

@ignore @mergeLength 
Scenario: Merge placed length annotations
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw <length1> with <segments1> on default layer with default style
  And I draw an <length2> with <segments2> on <layerName> with <styleName>
  Then I merge the two separate runs
  And I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | length1        | segments1 | length2        | segments2 | layerName   | styleName   |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 1         | UnlinkedLength | 3         | CustomLayer | CustomStyle |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 2         | LinkedLength   | 2         | CustomLayer | CustomStyle |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 3         | UnlinkedLength | 1         | CustomLayer | CustomStyle |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 1         | UnlinkedLength | 3         | CustomLayer | CustomStyle |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 2         | LinkedLength   | 2         | CustomLayer | CustomStyle |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 3         | UnlinkedLength | 1         | CustomLayer | CustomStyle |

@ignore @mergeLength @invalidMerge
Scenario: Merge placed length annotation to manual counted point
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw <length1> with <segments1> on default layer with default style
  And I draw a manual counted point
  Then I merge the two separate annotation groups
  And I validate the toaster message
  And I validate the Annotation Properties Side Panel

       Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | length1        | segments1 | 
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 1         | 
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 1         | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 1         | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 1         |

@ignore @mergeLength @invalidMerge
Scenario: Merge placed length annotation into itself
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw <length1> with <segments1> on default layer with default style
  Then I merge the length annotation into itself
  And I validate the toaster message
  And I validate the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | length1        | segments1 | 
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 1         | 
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 1         | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 1         | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 1         |

@ignore @mergeLength @invalidMerge
Scenario: Merge placed linked length annotations
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw <length1> with <segments1> on default layer with default style
  And I draw an <length2> with <segments2> on default layer with default style
  Then I merge the two separate annotation groups
  And I validate the toaster message

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | length1        | segments1 | length2        | segments2 | 
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 1         | UnlinkedLength | 3         | 
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 2         | LinkedLength   | 2         | 
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 3         | UnlinkedLength | 1         | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 1         | UnlinkedLength | 3         |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 2         | LinkedLength   | 2         | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 3         | UnlinkedLength | 1         |

@ignore @copyPaste
Scenario: Copy paste unlinked length annotation on same drawing 
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> on <layerName> with <styleName> 
  And I copy and paste the annotation on the same drawing
  Then I validate the Annotation Properties Side Panel

     Examples: 
    | regionIndustry | unitOfMeasure                | drawing     | pages | scale     | annotation     | layerName    | styleName   |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage  | 1     | 1/8" = 1' | UnlinkedLength | Default      | Default     |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage  | 1     | 1/8" = 1' | LinkedLength   | CustomLayer  | CustomStyle |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage  | 1     | 1 : 500   | UnlinkedLength | Default      | Default     |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage  | 1     | 1 : 500   | LinkedLength   | CustomLayer  | CustomStyle |

@ignore @copyPaste
Scenario: Copy paste unlinked length annotation on different drawing with scale
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> on <layerName> with <styleName> 
  And I copy and paste the annotation on a different drawing with <scale2>
  Then I validate the Annotation Properties Side Panel

     Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | layerName   | styleName   | scale2     |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | Default     | Default     | 1/8" = 1'  |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | CustomLayer | CustomStyle | 1/16" = 1' |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | Default     | Default     | 1 : 500    |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | CustomLayer | CustomStyle | 1 : 1000   |

@ignore @deletePoint
Scenario: Delete points in length run
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on <layerName> with <styleName> 
  And I delete <countOfPoints> by <deleteMethod>
  Then I validate the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | layerName   | styleName   | countOfPoints | deleteMethod |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 3        | Default     | Default     | 2             | shortcutKey  |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 4        | CustomLayer | CustomStyle | 3             | contextMenu  |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 5        | Default     | Default     | 3             | shortcutKey  |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 6        | CustomLayer | CustomStyle | 4             | contextMenu  |


@ignore @deleteAnnotationGroup
Scenario: Delete length annotation group
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on <layerName> with <styleName> 
  And I delete the annotation group by <deleteMethod>
  Then I validate the toaster message

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | layerName   | styleName   | deleteMethod |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 3        | Default     | Default     | shortcutKey  |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 4        | CustomLayer | CustomStyle | contextMenu  |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 5        | Default     | Default     | shortcutKey  |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 6        | CustomLayer | CustomStyle | contextMenu  |

@ignore @deleteAnnotationGroup
Scenario: Link an unlinked length annotation
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on <layerName> with <styleName> 
  And I link the unlinked annotation to estimating
  Then I validate the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation   | segments | layerName   | styleName   |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength | 3        | Default     | Default     |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength | 3        | CustomLayer | CustomStyle |
