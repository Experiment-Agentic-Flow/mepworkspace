@UnlinkedManualCountAnnotation 
Feature: Unlinked Manual Count Annotation Create and Modify

@basicDrawUnlinkedManualCount @addToRun
Scenario: Draw a 5 point unlinked manual count annotation using default layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator draws a five point unlinked manual count annotation on default layer with default style
  Then the estimator activates add to run by context menu to draw addtional annotations
  And the estimator locks the unlinked manual count annotation

@basicDrawUnlinkedManualCount @addToRun
Scenario: Cancel Add to Run for unlinked manual count annotation
  Given the estimator for LcSelenium has logged in
  When the estimator cancels the add to run by undo 
  Then the estimator cancels the add to run by annotation toolbar count button
  And the estimator cancels the add to run by context menu cancel 

@basicDrawUnlinkedManualCount @customLayerStyle @split
Scenario: Draw a 5 point unlinked manual count annotation using custom layer and custom style
  Given the estimator for LcSelenium has logged in
  When the estimator draws a five point unlinked manual count annotation on custom layer with custom style
  Then the estimator splits two points from a five point manual counted point group
  And the estimator deletes the custom style

@basicDrawUnlinkedManualCount @defaultLayerStyle @merge @uncount
Scenario: Merge placed unlinked manual count annotations
  Given the estimator for LcSelenium has logged in
  When the estimator merges the two separate unlinked manual count annotation groups
  And the estimator uncounts one point via annotation properties
  Then the estimator merges an unlinked manual count with an unlinked length annotation
  And the estimator merges the unlinked count into itself

@basicDrawUnlinkedManualCount @defaultLayerStyle @undo
Scenario: Undo active unlinked manual count draw operation by context menu
  Given the estimator for LcSelenium has logged in
  When the estimator removes one point via context menu undo while in active draw
  Then the estimator validates the total count updated after undo

@basicDrawUnlinkedManualCount @defaultLayerStyle @link @unlink
Scenario: Link and Unlink a manual count annotation
  Given the estimator for LcSelenium has logged in
  When the estimator links a five point manual count annotation group
  Then the estimator unlinks a five point manual count annotation group

@basicDrawUnlinkedManualCount @defaultLayerStyle @polarMode
Scenario: Draw a 5 point unlinked manual count annotation using polar mode
  Given the estimator for LcSelenium has logged in
  When the estimator enables polar mode and draws a five point unlinked manual count annotation
  Then the estimator moves a point and verifies its placement
  And the estimator deletes a point and verifies the updated total count
  
@basicDrawUnlinkedManualCount @defaultLayerStyle @multiPage
Scenario: Draw an unlinked multi page manual count 
  Given the estimator for LcSelenium has logged in
  When the estimator draws an unlinked multi page manual count annotation
  And the estimator deletes a continuation point
  Then the estimator updates the layer

  @basicDrawUnlinkedManualCount @defaultLayerStyle @updateStyle
  Scenario: Update unlinked manual count annotation style properties
    Given the estimator for LcSelenium has logged in
    When the etimator applies a new style preset to the unlinked manual count annotation
    Then the estimator updates the individual style properties
    And the estimator deletes the custom style

  @basicDrawUnlinkedManualCount @copyPaste
  Scenario: Copy and Paste unlinked manual count annotation same / different page
    Given the estimator for LcSelenium has logged in
    When the etimator copy and pastes unlinked manual count annotation on the same page
    Then the estimator copy and pastes unlinked manual count annotation on a different page

   

