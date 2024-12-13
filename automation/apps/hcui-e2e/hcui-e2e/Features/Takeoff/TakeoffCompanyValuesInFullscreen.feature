Feature: TakeoffCompanyValuesInFullScreen
  As an estimator
  I want to takeoff a Trade Service item with company values in full screen
  So that I can verify the company values are used for net price, discount multiplier and labor

Scenario: Takeoff a Trade Service item with company net price in full screen 
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for net price for a Trade Service item
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  When the estimator searches for Trade Service item with company net price
  And the estimator takes off the Trade Service item with company net price
  Then the Audit Trail Grid contains the Trade Service item with company net price
  And selects the menu from Item Library-Trade Service <MyContent>
  And the estimator adds back the initial value for net price for a Trade Service item

  Examples:
  | regionIndustry | MyContent          |
  | USElec         | Item Library-Trade Service       |

Scenario: Takeoff a Trade Service item with company labor in full screen with Trimble Labor
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a Trade Service item
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  When the estimator searches for Trade Service item with company labor
  And the estimator takes off the Trade Service item with company labor
  Then the Audit Trail Grid contains the Trade Service item with company labor
  And selects the menu from Item Library-Trade Service <MyContent>
  And the estimator adds back the initial value for labor for a Trade Service item

  Examples:
  | regionIndustry | MyContent          |
  | USElec         | Item Library-Trade Service       |

Scenario: Takeoff Assembly Library item with company net price in full screen with Trimble Labor
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for net price for a Trade Service item
  And selects the menu from <MyContent>
  And the estimator creates an Assembly Library with a Trade Service item with company net price
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  When the estimator searches and takeoff for Assembly Library item with company net price
  Then the Audit Trail Grid contains the Assembly Library item with company net price
  And selects the menu from Item Library-Trade Service <MyContent>
  And the estimator adds back the initial value for labor for a Trade Service item
  And the estimator selects the menu from Assembly Library <MyContent>
  And the estimator deletes the Assembly Library item with company net price

   Examples:
  | regionIndustry | MyContent          |
  | USElec         | Item Library-Trade Service       |
