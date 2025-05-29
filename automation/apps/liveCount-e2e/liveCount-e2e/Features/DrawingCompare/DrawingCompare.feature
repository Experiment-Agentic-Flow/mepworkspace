@DrawingCompare @AutoAlignment
Feature: Drawing Compare 

@DrawingCompareLinkedLength @AutoAlignment
Scenario: Perform an Auto Alignment Drawing Compare with Linked Length and verify annotations
  Given the estimator for LcSelenium has logged in
  When the estimator draws a linked length and performs a drawing compare with auto alignment
  Then the estimator validates the linked length annotation is present on resulting compare to drawing
  And the estimator validates the saved overlay is created

    Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@DrawingCompareLinkedLength @ManualAlignment
Scenario: Perform a Manual Alignment Drawing Compare with Linked Length and verify annotations
  Given the estimator for LcSelenium has logged in
  When the estimator draws a linked length and performs a drawing compare with manual alignment
  Then the estimator validates the linked length annotation is present on resulting compare to drawing
  And the estimator validates the saved overlay is created

    Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |

@DrawingCompareRestricted
Scenario: Perform a drawing compare when both drawings contain annotations
  Given the estimator for LcSelenium has logged in
  When the estimator compares two drawings that contain annotations
  Then the estimator validates the compare was not completed
  And the estimator validates the saved overlay is created

@DrawingCompare @SavedOverlay
# Save OVerlay > Verify no dupes allowed > Verify on Side Panel
# Save new overlay > > Verify button disalbed > VEnter new name > verify notification text > Verify Side Panel >
# OPen Overlay Settings > Set Transparency > Leave / Return > Verify Transparency
# Export Overlay > Verify File downloaded > Delete Overlay > Verify Overlay Deleted by toaster
Scenario: Create and overwite a saved overlay, then export and delete saved overlay
  Given the estimator for LcSelenium has logged in
  When the estimator creates then overwrites an existing saved overlay
  And the estimator modifies transparency settings for red and blue channels
  Then the estimator exports the saved overlay
  And the estimator deletes the saved overlay

