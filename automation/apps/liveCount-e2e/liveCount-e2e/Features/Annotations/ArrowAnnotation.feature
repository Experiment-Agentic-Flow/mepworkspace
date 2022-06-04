@Arrow Annotation
Feature: Arrow Annotation Create and Modify

@ignore
Scenario: Draw arrow annotation using layer and style
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> on <layerName> with <styleName> 
  And I select the annotation
  Then I validate the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation | layerName   | styleName   |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Arrow      | Default     | Default     |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Arrow      | CustomLayer | CustomStyle |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Arrow      | Default     | Default     |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Arrow      | CustomLayer | CustomStyle |

@ignore
Scenario: Update Layer and Style for placed arrow annotation
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> on default layer with default style 
  And I update its <layerName> and <styleName>
  Then I validate the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation | layerName     | styleName     |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Arrow      | CustomLayer   | CustomStyle   |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Arrow      | CustomLayer   | CustomStyle   |

@ignore
Scenario: Move placed arrow annotation by point
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> on <layerName> with <styleName> 
  And I move the annotation to a new location by its <point>
  And I leave and return to the canvas
  Then I validate the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation | layerName | styleName | point |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Arrow      | Default   | Default   | start |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Arrow      | Default   | Default   | end   |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Arrow      | Default   | Default   | start |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Arrow      | Default   | Default   | end   |

@ignore
Scenario: Delete placed arrow annotation 
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> on <layerName> with <styleName> 
  And I <delete> the annotation
  Then I validate the toaster

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation | layerName   | styleName   | delete      |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Arrow      | Default     | Default     | deleteKey   |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Arrow      | CustomLayer | CustomStyle | contextMenu |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Arrow      | Default     | Default     | deleteKey   |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Arrow      | CustomLayer | CustomStyle | contextMenu |

@ignore
Scenario: Copy paste arrow annotation on same drawing 
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> on <layerName> with <styleName> 
  And I copy and paste the annotation on the same drawing
  Then I validate the Annotation Properties Side Panel

     Examples: 
    | regionIndustry | unitOfMeasure                | drawing     | pages | scale     | annotation | layerName | styleName |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage  | 1     | 1/8" = 1' | Arrow      | Default   | Default   |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage  | 1     | 1 : 500   | Arrow      | Default   | Default   |

@ignore
Scenario: Copy paste arrow annotation on different drawing 
  Given I upload a <drawing> with <pages> and set <scale>
  When I draw an <annotation> on <layerName> with <styleName> 
  And I copy and paste the annotation on a different drawing
  Then I validate the Annotation Properties Side Panel

     Examples: 
    | regionIndustry | unitOfMeasure                | drawing | pages | scale     | annotation | layerName | styleName |
    | LcSelenium     | Imperial (feet, inches)      | 4Page   | 4     | 1/8" = 1' | Arrow      | Default   | Default   |
    | LcSelenium     | Metric (centimeters, meters) | 4Page   | 4     | 1 : 500   | Arrow      | Default   | Default   | 
