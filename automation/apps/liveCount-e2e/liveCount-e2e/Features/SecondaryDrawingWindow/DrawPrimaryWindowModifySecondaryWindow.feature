@SecondaryDrawingWindow 
Feature: Sync Annotations Drawn on primary and modified on secondary drawing window

@secondaryDrawingWindow
Scenario: Draw rectangular workspace on primary and modify on the secondary drawing window
Given the estimator for LcSelenium has logged in
And the estimator draws a rectangular workspace on the primary drawing
When the estimator verifies the rectangular workspace is synced to the secondary drawing window
Then the estimator moves the rectangular workspace to a new location on the secondary drawing window
And the estimator selects the rectangular workspace at its new location on the primary drawing
And the estimator deletes the rectangular ws on the primary

And the estimator draws a polygon workspace on the primary drawing
When the estimator verifies the polygon workspace is synced to the secondary drawing window
Then the estimator moves the polygon workspace to a new location on the secondary drawing window
And the estimator selects the polygon workspace at its new location on the primary drawing

#And the estimator draws an unlinked area on the primary drawing
#When the estimator verifies the unlinked area is synced to the secondary drawing window
#Then the estimator resizes the unlinked area on the secondary drawing window
#And the estimator selects and verifies the unlinked area on the primary drawing
#
#And the estimator draws an unlinked length on the primary drawing
#When the estimator verifies the unlinked length is synced to the secondary drawing window
#Then the estimator resizes the unlinked length on the secondary drawing window
#And the estimator selects and verifies the unlinked length on the primary drawing
#
#And the estimator draws an unlinked manual count on the primary drawing
#When the estimator verifies the unlinked manual count is synced to the secondary drawing window
#Then the estimator performs an add to run on the unlinked manual count on the secondary drawing window
#And the estimator selects and verifies the unlinked manual count on the primary drawing
#
#And the estimator draws a polygon on the primary drawing
#When the estimator verifies the polygon is synced to the secondary drawing window
#Then the estimator resizes the polygon on the secondary drawing window
#And the estimator selects and verifies the polygon on the primary drawing
#
#And the estimator draws a rectangle on the primary drawing
#When the estimator verifies the rectangle is synced to the secondary drawing window
#Then the estimator resizes the rectangle on the secondary drawing window
#And the estimator selects and verifies the rectangle on the primary drawing
#
#And the estimator draws a circle on the primary drawing
#When the estimator verifies the circle is synced to the secondary drawing window
#Then the estimator resizes the circle on the secondary drawing window
#And the estimator selects and verifies the circle on the primary drawing
#
#And the estimator draws a circle on the primary drawing
#When the estimator verifies the circle is synced to the secondary drawing window
#Then the estimator resizes the circle on the secondary drawing window
#And the estimator selects and verifies the circle on the primary drawing
#
#And the estimator draws a note on the primary drawing
#When the estimator verifies the note is synced to the secondary drawing window
#Then the estimator updates the note text on the secondary drawing window
#And the estimator selects and verifies the note on the primary drawing
#
#And the estimator draws an arrow on the primary drawing
#When the estimator verifies the arrow is synced to the secondary drawing window
#Then the estimator copies and pastes the arrow on the secondary drawing window
#And the estimator selects and verifies the arrow on the primary drawing
#
#And the estimator draws a line highlighter on the primary drawing
#When the estimator verifies the line highlighter is synced to the secondary drawing window
#Then the estimator moves one point in the line highlighter to a new location on the secondary drawing window
#And the estimator selects and verifies the line highlighter on the primary drawing
#
#And the estimator draws a freehand highlighter on the primary drawing
#When the estimator verifies the freehand highlighter is synced to the secondary drawing window
#Then the estimator moves the freehand highlighter to a new location on the secondary drawing window
#And the estimator selects and verifies the freehand highlighter on the primary drawing
#
#And the estimator draws a dimension on the primary drawing
#When the estimator verifies the dimension is synced to the secondary drawing window
#Then the estimator resizes the dimension on the secondary drawing window
#And the estimator selects and verifies the dimension on the primary drawing










#Scenario: Draw annotations on primary and sync to secondary drawing window
#
#  Given the estimator for LcSelenium has logged in
#  And the estimator creates a new <unitOfMeasure> job
#  And the estimator uploads the drawing and set <unitOfMeasure> scale
#  When the estimator launches a secondary drawing window from the canvas drawing dropdown
#  And the estimator switches focus to secondary drawing window
#  Then the estimator validates the url of the secondary drawing window
#  And the estimator validates the detached drawing name in dropdown
#
#
#
#    When the estimator launches a secondary drawing window from the canvas drawing dropdown
#  And the estimator switches focus to secondary drawing window
#  Then the estimator validates the url of the secondary drawing window
#  And the estimator validates the detached drawing name in dropdown
#
#    When the estimator launches a secondary drawing window from the canvas left hand panel drawing list
#  And the estimator switches focus to secondary drawing window
#  Then the estimator validates the url of the secondary drawing window
#  And the estimator validates the detached drawing name in the canvas left hand panel drawing list
#
#
#
#    Then the estimator validates the context menu is shown on detached window for synced annotation
