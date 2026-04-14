Feature: GraphicalTakeoffCompanyValuesPro

As an estimator
  I want to takeoff a Trade Service item with company values in graphical takeoff
  So that I can verify the company values are used for net price, discount multiplier and labor

@p1 @beethoven
Scenario: Takeoff Assembly Library item with company discount multiplier in graphical
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for discount multiplier for a Trade Service item
  And the estimator creates an Assembly Library with a Trade Service item with company discount multiplier
  When the estimator creates an estimate and takes off in canvas the Assembly Library item with company discount multiplier
  Then the Audit Trail Grid contains the Assembly Library item with company discount multiplier

  Examples:
  | regionIndustry | MyContent                  |
  | USPro          | Item Library-Trade Service |

@p1 @beethoven
Scenario: Takeoff Assembly Library item with company labor in graphical with Trimble Labor
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a Trade Service item
  And the estimator creates an Assembly Library with a Trade Service item with company labor  
  When the estimator creates an estimate and take off in canvas the Assembly Library item with company labor
  Then the Audit Trail Grid contains the Assembly Library item with company labor with Trimble Labor

   Examples:
  | regionIndustry | MyContent                  |
  | USPro          | Item Library-Trade Service       |
