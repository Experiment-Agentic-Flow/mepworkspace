@CanvasDrawingsList
Feature: Canvas Drawings List Left Hand Panel

@canvasDrawingsListDrawingScale
Scenario: Set Scale on Drawings Page 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator expands the canvas left hand panel drawing list
  Then the estimator validates the drawing scale on canvas drawing list for '<unitOfMeasure>'

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |   

  @canvasDrawingsListDrawingScale
  Scenario: Update Scale on canvas 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator expands the canvas left hand panel drawing list
  And the estimator updates drawing scale on the canvas for '<unitOfMeasure>'
  Then the estimator validates the updated drawing scale on canvas drawing list for '<unitOfMeasure>'

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@canvasDrawingsListDrawingStatus
  Scenario: Set In Progress status on Drawings Page 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  And the estimator sets status to In Progress
  When the estimator expands the canvas left hand panel drawing list
  Then the estimator validates the In Progress status on canvas drawing list

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 

@canvasDrawingsListDrawingStatus
  Scenario: Set Completed status on Drawings Page 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  And the estimator sets status to Completed
  When the estimator expands the canvas left hand panel drawing list
  Then the estimator validates the Completed status on canvas drawing list

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@canvasDrawingsListDrawingHasAnnotations
  Scenario: Drawing has annotations icon present
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws one segment unlinked length annotation on default layer with default style 
  And the estimator expands the canvas left hand panel drawing list
  Then the estimator validates the drawing has annotation icon is present

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
