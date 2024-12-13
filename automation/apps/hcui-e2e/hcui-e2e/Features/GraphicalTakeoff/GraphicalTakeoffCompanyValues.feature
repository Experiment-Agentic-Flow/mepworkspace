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


Scenario: Takeoff a Trade Service item with company labor in graphical with Neca Labor
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a Trade Service item with Neca Labor
  And the estimator creates a project, estimate with Neca labor and uploads a drawing
  When the estimator searches and takes off in canvas the Trade Service item with company labor
  Then the Audit Trail Grid contains the Trade Service item with no company labor with Neca Labor
  And selects the menu from Item Library-Trade Service <MyContent>
  And the estimator adds back the initial value for Labor for a Trade Service item

  Examples:
  | regionIndustry | MyContent          |
  | USElec         | Item Library-Trade Service  |

Scenario: Takeoff Assembly Library item with company discount multiplier in graphical
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for discount multiplier for a Trade Service item
  And the estimator creates an Assembly Library with a Trade Service item with company discount multiplier
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator searches and takes off in canvas the Assembly Library item with company discount multiplier
  Then the Audit Trail Grid contains the Assembly Library item with company discount multiplier
  And selects the menu from Item Library-Trade Service <MyContent>
  And the estimator adds back the initial value for discount multiplier for a Trade Service item
  And the estimator selects the menu from Assembly Library <MyContent>
  And the estimator deletes the Assembly Library item with company discount multiplier

  Examples:
  | regionIndustry | 
  | USElec         |
