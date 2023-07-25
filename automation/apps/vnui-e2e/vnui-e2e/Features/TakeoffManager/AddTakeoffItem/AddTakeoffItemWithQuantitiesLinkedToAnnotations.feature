Feature: AddTakeoffItemWithQuantitiesLinkedToAnnotations

As an estimator, I want to add new Takeoff Items so that I can link the Takeoff Quantities from these items to annotations on my drawing.

@Smoke
Scenario: Add new Takeoff Item with the Takeoff Quantities linked to annotations on the drawing
  Given the <estimator> has logged in
  And the estimator is on the graphical takeoff page
  When the estimator clicks the Add Takeoff button
  And enters the Item Description
  * selects <item type> from the Item Type dropdown menu
  * links the Takeoff Quantities of <item type> to annotations on the drawing
  * clicks the Create Takeoff button
  Then the new Takeoff Item should be added to the Takeoff Manager Table

  Examples:
    | estimator  | item type |
    | VnQAPoovin | Window    |
