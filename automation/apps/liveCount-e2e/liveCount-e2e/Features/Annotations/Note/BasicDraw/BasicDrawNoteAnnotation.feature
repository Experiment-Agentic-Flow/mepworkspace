@BasicDrawNoteAnnotation 
Feature: Basic Draw Note Annotation

@basicDrawNoteAnnotation @copyPaste @lockAnnotation
Scenario: Draw a Note Annotation with custom text on default layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator draws a note annotation on default layer with default style
  And the estimator updates the note style properties
  Then the estimator copy and pastes the note on the same drawing
  And the estimator locks the note annotation via the context menu


@basicDrawNoteAnnotation @copyPaste 
Scenario: Draw a Note Annotation with custom text on custom layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator draws a note annotation on custom layer with custom style 
  And the estimator updates the note text
  Then the estimator copy and pastes the note on a different drawing
  And the estimator deletes the custom style

@annotationLock @move @updateLayer
Scenario: Update Note Annotation Layer and Move
Given the estimator for LcSelenium has logged in
When the estimator draws a note annotation on custom layer with custom style 
And the estimator updates the note layer
Then the estimator moves the note to a new location
And the estimator deletes the annotation

