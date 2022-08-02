@ArrowAnnotation
Feature: Arrow Annotation Create and Modify

@ignore
Scenario: Draw arrow annotation using layer and style
  Given the estimator uploads a <drawing> with <pages> and set <scale>
  When the estimator draws an <annotation> on <layerName> with <styleName> 
  And the estimator selects the annotation
  Then the estimator validates the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation | layerName   | styleName   |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Arrow      | Default     | Default     |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Arrow      | CustomLayer | CustomStyle |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Arrow      | Default     | Default     |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Arrow      | CustomLayer | CustomStyle |

@ignore
Scenario: Update Layer and Style for placed arrow annotation
  Given the estimator uploads a <drawing> with <pages> and set <scale>
  When the estimator draws an <annotation> on default layer with default style 
  And the estimator updates its <layerName> and <styleName>
  Then the estimator validates the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation | layerName     | styleName     |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Arrow      | CustomLayer   | CustomStyle   |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Arrow      | CustomLayer   | CustomStyle   |

@ignore
Scenario: Move placed arrow annotation by point
  Given the estimator uploads a <drawing> with <pages> and set <scale>
  When the estimator draws an <annotation> on <layerName> with <styleName> 
  And the estimator moves the annotation to a new location by its <point>
  And the estimator leaves and return to the canvas
  Then the estimator validates the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation | layerName | styleName | point |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Arrow      | Default   | Default   | start |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Arrow      | Default   | Default   | end   |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Arrow      | Default   | Default   | start |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Arrow      | Default   | Default   | end   |

@ignore
Scenario: Delete placed arrow annotation 
  Given the estimator uploads a <drawing> with <pages> and set <scale>
  When the estimator draws an <annotation> on <layerName> with <styleName> 
  And the estimator <delete> the annotation
  Then the estimator validates the toaster

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation | layerName   | styleName   | delete      |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Arrow      | Default     | Default     | deleteKey   |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Arrow      | CustomLayer | CustomStyle | contextMenu |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Arrow      | Default     | Default     | deleteKey   |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Arrow      | CustomLayer | CustomStyle | contextMenu |

@ignore
Scenario: Copy paste arrow annotation on same drawing 
  Given the estimator uploads a <drawing> with <pages> and set <scale>
  When the estimator draws an <annotation> on <layerName> with <styleName> 
  And the estimator copy and pastes the annotation on the same drawing
  Then the estimator validatse the Annotation Properties Side Panel

     Examples: 
    | regionIndustry | unitOfMeasure                | drawing     | pages | scale     | annotation | layerName | styleName |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage  | 1     | 1/8" = 1' | Arrow      | Default   | Default   |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage  | 1     | 1 : 500   | Arrow      | Default   | Default   |

@ignore
Scenario: Copy paste arrow annotation on different drawing 
  Given the estimator uploads a <drawing> with <pages> and set <scale>
  When the estimator draws an <annotation> on <layerName> with <styleName> 
  And the estimator copy and pastes the annotation on a different drawing
  Then the estimator validates the Annotation Properties Side Panel

     Examples: 
    | regionIndustry | unitOfMeasure                | drawing | pages | scale     | annotation | layerName | styleName |ticke 
    | LcSelenium     | Imperial (feet, inches)      | 4Page   | 4     | 1/8" = 1' | Arrow      | Default   | Default   |
    | LcSelenium     | Metric (centimeters, meters) | 4Page   | 4     | 1 : 500   | Arrow      | Default   | Default   | 
