@LinkedManualCountAnnotation 
Feature: Linked Manual Count Annotation Create and Modify

@basicDrawLinkedManualCount @addToRun
Scenario: Draw a 5 point linked manual count annotation using default layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator draws a five point linked manual count annotation on default layer with default style
  Then the estimator activates add to run by context menu to draw addtional annotations
  And the estimator locks the linked manual count annotation

@basicDrawLinkedManualCount @addToRun
Scenario: Cancel Add to Run for linked manual count annotation
  Given the estimator for LcSelenium has logged in
  #needs updating for linked draw
  When the estimator cancels the add to run by undo 
  Then the estimator cancels the add to run by annotation toolbar count button
  And the estimator cancels the add to run by context menu cancel 

@basicDrawLinkedManualCount @customLayerStyle @split
Scenario: Draw a 5 point linked manual count annotation using custom layer and custom style
  Given the estimator for LcSelenium has logged in
  When the estimator draws a five point linked manual count annotation on custom layer with custom style
  Then the estimator splits two points from a five point manual counted point group
  And the estimator deletes the custom style

@basicDrawLinkedManualCount @defaultLayerStyle @merge @uncount
Scenario: Merge placed linked manual count annotations
  Given the estimator for LcSelenium has logged in
  #needs revision 
  When the estimator merges the two separate unlinked manual count annotation groups
  And the estimator uncounts one point via annotation properties
  Then the estimator merges an unlinked manual count with an unlinked length annotation
  And the estimator merges the unlinked count into itself

@basicDrawLinkedManualCount @defaultLayerStyle @undo
Scenario: Undo active linked manual count draw operation by context menu
  Given the estimator for LcSelenium has logged in
  # needs updatingfor linked draw
  When the estimator removes one point via context menu undo while in active draw
  Then the estimator validates the total count updated after undo

@basicDrawLinkedManualCount @defaultLayerStyle @polarMode
Scenario: Draw a 5 point linked manual count annotation using polar mode
  Given the estimator for LcSelenium has logged in
  When the estimator enables polar mode and draws a five point linked manual count annotation
  Then the estimator moves a point and verifies its placement
  And the estimator deletes a point and verifies the toaster message
  
@basicDrawLinkedManualCount @defaultLayerStyle @multiPage
Scenario: Draw a linked multi page manual count 
  Given the estimator for LcSelenium has logged in
  When the estimator draws a linked multi page manual count annotation
  And the estimator deletes a continuation point
  Then the estimator updates the layer

@basicDrawLinkedManualCount @defaultLayerStyle @updateStyle
Scenario: Update linked manual count annotation style properties
  Given the estimator for LcSelenium has logged in
  When the etimator applies a new style preset to the linked manual count annotation
  Then the estimator updates the individual style properties
  And the estimator deletes the custom style

@basicDrawLinkedManualCount @copyPaste
Scenario: Copy and Paste linked manual count annotation same / different page
  Given the estimator for LcSelenium has logged in
  When the etimator copy and pastes linked manual count annotation on the same page
  Then the estimator copy and pastes linked manual count annotation on a different page
