@LengthAnnotation
Feature: Length Annotation Create and Modify

@ignore @basicLengthDraw
Scenario: Draw length annotation using layer and style
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on <layerName> with <styleName> 
  And I select the annotation
  Then I validate the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale      | annotation      | segments | layerName   | styleName   |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/4" = 1'  | UnlinkedLength  | 1        | Default     | Default     |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1'  | UnlinkedLength  | 3        | Default     | Default     |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/16" = 1' | LinkedLength    | 5        | CustomLayer | CustomStyle |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/32" = 1' | LinkedLength    | 7        | CustomLayer | CustomStyle |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 100    | UnlinkedLength  | 2        | Default     | Default     |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 250    | UnlinkedLength  | 4        | Default     | Default     |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500    | LinkedLength    | 6        | CustomLayer | CustomStyle |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 1000   | LinkedLength    | 8        | CustomLayer | CustomStyle |

@ignore @basicLengthDraw
Scenario: Draw length annotation using polar mode
  Given I upload a <drawing> with <pages> and set <scale>
  And I set <polarAngle> and activate it on canvas
  When I draw an <annotation> with <segments> on default layer with default style 
  And I select the annotation
  Then I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale      | annotation     | segments | polarAngle |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/4" = 1'  | UnlinkedLength | 1        | 7.5        |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1'  | UnlinkedLength | 3        | 15         |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/16" = 1' | LinkedLength   | 5        | 22.5       |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 100    | UnlinkedLength | 2        | 30         |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 250    | UnlinkedLength | 4        | 45         |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500    | LinkedLength   | 6        | 90         |  

 @ignore @basicLengthDraw
Scenario: Undo active length draw operations
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style and remain in active draw
  And I perform <countOfUndo> by <undoMethod>
  Then I validate the Annotation Properties Side Panel
  
      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | countOfUndo | undoMethod  |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 5        | 1           | contextMenu |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 5        | 2           | shortcutKey |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 5        | 3           | contextMenu |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 5        | 4           | shortcutKey |

@ignore @UpdateLayerStyle
Scenario: Update Layer and Style for placed length annotation
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style 
  And I update its <layerName> and <styleName>
  Then I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale      | annotation      | segments | layerName   | styleName   |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1'  | UnlinkedLength  | 3        | CustomLayer | CustomLayer |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1'  | LinkedLength    | 5        | CustomLayer | CustomStyle |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500    | UnlinkedLength  | 4        | CustomLayer | CustomLayer |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500    | LinkedLength    | 6        | CustomLayer | CustomStyle |


@ignore @movePoint
Scenario: Move placed length annotation by point
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on <layerName> with <styleName>  
  And I move the annotation to a new location by its <point>
  And I leave and return to the canvas
  Then I validate the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | layerName   | styleName   | point    |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 1        | Default     | Default     | start    |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 2        | Default     | Default     | interior |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 3        | CustomLayer | CustomStyle | end      |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 1        | Default     | Default     | start    |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 2        | Default     | Default     | interior |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 3        | CustomLayer | CustomStyle | end      |

@ignore @verticalLength
Scenario: Draw length annotation with vertical length
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  And I activate <verticalLengthMode> by <activationMethod> >when in run 
  And I apply <verticalValue>
  Then I validate the Annotation Properties Side Panel

        Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | verticalLengthMode | verticalValue | activationMethod |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 3        | Adders             | 10            | contextMenu      |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 5        | Adders             | 100.50        | shortcutKey      |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 3        | Elevation          | 25            | shortcutKey      |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 3        | Elevation          | -50           | contextMenu      |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 2        | Adders             | 5             | shortcutKey      |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 3        | Adders             | 50.55         | contextMenu      |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 4        | Elevation          | 33.33         | shortcutKey      |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 5        | Elevation          | -75.75        | contextMenu      |

@ignore @verticalLength
Scenario: Update vertical length value for placed length annotation
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  And I activate <verticalLengthMode> by <activationMethod> >when in run 
  And I apply <verticalValue>
  Then I apply a <newVerticalValue> in the Annotation Properties Side Panel 
  And I validate the Annotation Properties Side Panel

        Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | verticalLengthMode | verticalValue | newVerticalValue | activationMethod |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 3        | Adders             | 10            | 5.25             | contextMenu      |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 5        | Adders             | 100.50        | 0                | shortcutKey      |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 3        | Elevation          | 25            | -10              | contextMenu      |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 3        | Elevation          | -50           | 100              | shortcutKey      |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 2        | Adders             | 5             | 20               | contextMenu      |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 3        | Adders             | 50.55         | 3.33             | shortcutKey      |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 4        | Elevation          | 33.33         | .5               | contextMenu      |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 5        | Elevation          | -75.75        | 0                | shortcutKey      |

 @ignore @disconnected
Scenario: Draw disconnected length annotation 
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  And I activate disconnected takeoff when in run
  And I draw run with <numerOfDisconnects>
  Then I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | numerOfDisconnects | 
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 5        | 1                  | 
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 5        | 2                  | 
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 5        | 3                  |  
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 5        | 4                  | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 5        | 1                  | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 5        | 2                  | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 5        | 3                  | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 5        | 4                  |

@ignore @uncountPoints
Scenario: Draw length annotation with uncounted points
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  And I activate uncounted mode when in run
  And I draw run with <numerOfUncountedPoints>
  Then I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | numberOfUncountedPoints | 
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 5        | 3                       | 
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 5        | 5                       | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 5        | 1                       | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 5        | 2                       |

@ignore @uncountPoints
Scenario: Uncount points in placed length run
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  Then I uncount <numberOfUncountedPoints> by <uncountMethod>
  And I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | numberOfUncountedPoints | uncountMethod        |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 5        | 3                       | annotationProperties |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 5        | 5                       | shortcutKey          |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 5        | 1                       | annotationProperties |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 5        | 2                       | shortcutKey          |

@ignore @uncountPoints
Scenario: Re-count uncounted points in placed length run
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> with <segments> on default layer with default style
  Then I uncount <numberOfUncountedPoints> by <uncountMethod>
  And I recount <numberOfUncountedPoints> by <uncountMethod>
  And I validate the Annotation Properties Side Panel

      Examples:
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation     | segments | numberOfUncountedPoints | uncountMethod        |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | UnlinkedLength | 5        | 3                       | annotationProperties |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | LinkedLength   | 5        | 5                       | shortcutKey          |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | UnlinkedLength | 5        | 1                       | annotationProperties |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | LinkedLength   | 5        | 2                       | shortcutKey          |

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
