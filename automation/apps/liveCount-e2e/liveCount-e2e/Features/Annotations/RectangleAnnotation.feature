@RectangleAnnotation
Feature: Rectangle Annotation Create and Modify

Scenario: Draw rectangle annotation using layer and style
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload a <drawing> and set <scale>
  When I draw an annotation with on <layerName> with <styleName> 
  And I select the annotation
  Then I validate <styleName>, <layerName>, <annotation>, <userName>, <area> and <perimeter> from Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | scale     | layerName   | styleName   | annotation | userName                                               | area      | perimeter |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1/8" = 1' | Default     | Default     | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 148.02 ft | 48.67 ft |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1/8" = 1' | CustomLayer | CustomStyle | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 148.02 ft | 48.67 ft |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1 : 500   | Default     | Default     | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 375.61 m  | 105.79 ft |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1 : 500   | CustomLayer | CustomStyle | Rectangle  | lcselenium@trimbleautomation.com trimbleautomation.com | 77.52 m   | 77.52 m   |




