Feature: GraphicalTakeoffCompanyValues

As an estimator
  I want to takeoff a Trade Service item with company values in graphical takeoff
  So that I can verify the company values are used for net price, discount multiplier and labor

Scenario: Takeoff a Trade Service item with company discount multiplier in graphical 
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for discount multiplier for a Trade Service item
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator searches and takes off in canvas the Trade Service item with company discount multiplier
  Then the Audit Trail Grid contains the Trade Service item with company discount multiplier
  And selects the menu from Item Library-Trade Service <MyContent>
  And the estimator adds back the initial value for discount multiplier for a Trade Service item

  Examples:
  | regionIndustry | MyContent          |
  | USElec         | Item Library-Trade Service       |
