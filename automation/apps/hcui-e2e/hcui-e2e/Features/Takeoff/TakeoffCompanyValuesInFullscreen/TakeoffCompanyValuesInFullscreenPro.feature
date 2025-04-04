Feature: TakeoffCompanyValuesInFullScreenPro
  As an estimator
  I want to takeoff a Trade Service item with company values in full screen
  So that I can verify the company values are used for net price, discount multiplier and labor

  @ignore
  #added ignore tag due to this bug https://jira.trimble.tools/browse/HON-31893
Scenario: Takeoff Assembly Library item with company net price in full screen
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for net price for a Trade Service item
  And the estimator creates an Assembly Library with a Trade Service item with company net price  
  When the estimator creates and estimate and takeoff an Assembly Library with an item with company net price
  Then the Audit Trail Grid contains the Assembly Library item with company net price

   Examples:
  | regionIndustry | MyContent                  |
  | USPro          | Item Library-Trade Service       |

Scenario: Takeoff Assembly Library item with company labor in full screen with Neca Labor
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a Trade Service item
  And the estimator creates an Assembly Library with a Trade Service item with company labor  
  When the estimator creates and estimate with Neca Labor and takeoff an Assembly Library with an item with company labor
  Then the Audit Trail Grid contains the Assembly Library item with company labor with Neca Labor

   Examples:
  | regionIndustry | MyContent                  |
  | USPro          | Item Library-Trade Service       |
