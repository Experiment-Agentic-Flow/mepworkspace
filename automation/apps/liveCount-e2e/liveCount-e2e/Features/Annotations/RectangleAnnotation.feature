@RectangleAnnotation
Feature: Rectangle Annotation Create and Modify

Scenario: Draw rectangle annotation using default layer and style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I draw a rectangle annotation on default layer with default style
  And I select the annotation
  Then I validate the Annotation Properties Side Panel for <unitofMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |    
  
@ignore
Scenario: Draw rectangle annotation using custom layer and style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload a <drawing> and set <scale>
  When I draw an <annotation> on <layerName> with <styleName> 
  And I select the annotation
  Then I validate <layerName>, <styleName>, <annotation>, <userName>, <area>, and <perimeter> from Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | scale     | layerName   | styleName   | annotation | userName                                               | area     | perimeter |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1/8" = 1' | CustomLayer | CustomStyle | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 91.84 ft | 38.33 ft  |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1 : 500   | CustomLayer | CustomStyle | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 231.45 m | 60.85 m   |


@ignore
Scenario: Update Layer and Style for placed rectangle annotation
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload a <drawing> and set <scale>
  When I draw an annotation with on <layerName> with <styleName>  
  And I update <layerName> and <styleName>
  And I select the annotation
  Then I validate <layerName>, <styleName>, <annotation>, <userName>, <area>, and <perimeter> from Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | scale     | layerName   | styleName   | annotation | userName                                               | area     | perimeter |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1/8" = 1' | CustomLayer | CustomStyle | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 91.84 ft | 38.33 ft  |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1 : 500   | CustomLayer | CustomStyle | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 77.52 m  | 77.52 m   |

@ignore
Scenario: Move placed rectangle annotation 
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload a <drawing> and set <scale>
  When I draw an annotation with on <layerName> with <styleName>
  And I move the annotation to a new location
  And I leave and return to the canvas
  And I select the annotation
  Then I validate <layerName>, <styleName>, <annotation>, <userName>, <area>, and <perimeter> from Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | scale     | layerName   | styleName   | annotation | userName                                               | area     | perimeter |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1/8" = 1' | Default     | Default     | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 91.84 ft | 38.33 ft  |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1 : 500   | Default     | Default     | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 375.61 m | 105.79 ft |   
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1/8" = 1' | CustomLayer | CustomStyle | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 91.84 ft | 38.33 ft  |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1 : 500   | CustomLayer | CustomStyle | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 77.52 m  | 77.52 m   |

@ignore
Scenario: Delete placed rectangle annotation 
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload a <drawing> and set <scale>
  When I draw an annotation with on <layerName> with <styleName> 
  And I <delete> the annotation
  Then I validate the toaster

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale     | annotation | layerName   | styleName   | delete      |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Rectangle  | Default     | Default     | deleteKey   |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Rectangle  | Default     | Default     | deleteKey   |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1' | Rectangle  | CustomLayer | CustomStyle | contextMenu |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500   | Rectangle  | CustomLayer | CustomStyle | contextMenu |

@ignore
Scenario: Copy paste rectangle annotation on same drawing 
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload a <drawing> and set <scale>
  When I draw an annotation with on <layerName> with <styleName> 
  And I copy and paste the annotation on the same drawing
  And I select the annotation
  Then I validate <layerName>, <styleName>, <annotation>, <userName>, <area>, and <perimeter> from Annotation Properties Side Panel

     Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | scale     | layerName   | styleName   | annotation | userName                                               | area     | perimeter |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1/8" = 1' | Default     | Default     | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 91.84 ft | 38.33 ft  |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1 : 500   | Default     | Default     | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 375.61 m | 105.79 ft |   
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1/8" = 1' | CustomLayer | CustomStyle | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 91.84 ft | 38.33 ft  |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1 : 500   | CustomLayer | CustomStyle | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 77.52 m  | 77.52 m   |

@ignore
Scenario: Copy paste rectangle annotation on different drawing 
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload a <drawing> and set <scale>
  When I draw an annotation with on <layerName> with <styleName> 
  And I copy and paste the annotation on a different drawing
  And I select the annotation
  Then I validate <layerName>, <styleName>, <annotation>, <userName>, <area>, and <perimeter> from Annotation Properties Side Panel

     Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | scale     | layerName   | styleName   | annotation | userName                                               | area     | perimeter |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1/8" = 1' | Default     | Default     | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 91.84 ft | 38.33 ft  |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1 : 500   | Default     | Default     | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 375.61 m | 105.79 ft |   
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1/8" = 1' | CustomLayer | CustomStyle | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 91.84 ft | 38.33 ft  |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1 : 500   | CustomLayer | CustomStyle | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 77.52 m  | 77.52 m   |


