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

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trade Service |


Scenario: Takeoff a Trade Service item with company labor in graphical with Neca Labor
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a Trade Service item with Neca Labor
  And the estimator creates a project, estimate with Neca labor and uploads a drawing
  When the estimator searches and takes off in canvas the Trade Service item with company labor
  Then the Audit Trail Grid contains the Trade Service item with no company labor with Neca Labor

  Examples:
  | regionIndustry | MyContent          |TypeOfItem |
  | USElec         | Item Library-Trade Service  | Trade Service |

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

Scenario: Takeoff Trimble Assembly item with company discount multiplier in graphical
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for net price for a Trade Service item specific to a Trimble Assembly 
  When the estimator creates an estimate and takes off in canvas the Trimble Assembly with company net price item 
  Then the Audit Trail Grid contains the Trimble Assembly with company net price item

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trimble Assembly |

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

  Scenario: Takeoff a Favorites item with company discount multiplier in graphical 
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for discount multiplier for a Trade Service item
  When the estimator creates an estimate and takes off in canvas a Favorite item with company discount multiplier
  Then the Audit Trail Grid contains the Favorites item with company discount multiplier

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trade Service |
