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

Scenario: Takeoff Trimble Assembly item with company discount multiplier in graphical
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for net price for a Trade Service item specific to a Trimble Assembly 
  When the estimator creates an estimate and takes off in canvas the Trimble Assembly with company net price item 
  Then the Audit Trail Grid contains the Trimble Assembly with company net price item

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trimble Assembly |

Scenario: Takeoff a Favorites item with company discount multiplier in graphical 
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for discount multiplier for a Trade Service item
  When the estimator creates an estimate and takes off in canvas a Favorite item with company discount multiplier
  Then the Audit Trail Grid contains the Favorites item with company discount multiplier

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Takeoff a Favorites item with company labor in graphical with Neca Labor
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a Trade Service item with Neca Labor
  When the estimator creates an estimate and takes off in canvas a Favorite item with NECA Labor
  Then the Audit Trail Grid contains the Favorites item with no company labor with Neca Labor

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Takeoff a Trade Service item with company discount multiplier and update with user discount multiplier in Summary 
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for discount multiplier for a Trade Service item
  And the estimator creates an estimate and takes off in canvas a Trade Service item with company discount multiplier
  When the estimator updates the company discount multiplier with user discount multiplier in Summary
  Then the Summary and Audit Trail values are calculated using user discount multiplier values

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Retakeoff a Trade Service item after adding company discount multiplier
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate and takes off in canvas a Trade Service item 
  And selects the menu from <MyContent>
  And the estimator adds company value for discount multiplier for a Trade Service item
  When the estimator retakeoff the same Trade Service item in canvas
  Then the original discount multiplier values are used in Audit Trail and Summary  

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Retakeoff a Trade Service item after adding company value for labor to a NECA estimate
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate with NECA labor and takes off in canvas a Trade Service item 
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a Trade Service item
  When the estimator retakeoff the same Trade Service item to NECA estimate in canvas
  Then the original NECA labor values are used in Audit Trail and Summary  

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Retakeoff a Trade Service item after editing discount multiplier in Summary
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate and takes off in canvas a Trade Service item 
  And the estimator edits discount multiplier in Summary
  When the estimator retakeoff the same Trade Service item in canvas
  Then the edited discount multiplier value is used in Audit Trail for the retakeoff item

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Retakeoff a Trade Service item after editing labor in Summary on a NECA estimate
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate with NECA labor and takes off in canvas a Trade Service item 
  And the estimator edits labor in Summary
  When the estimator retakeoff the same Trade Service item to NECA estimate in canvas
  Then the edited NECA labor values are used in Audit Trail for the retakeoff item 

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Replace Count based Trade Service item with Length based Trade Service item with company discount multiplier
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for discount multiplier for a length based Trade Service item
  And the estimator creates an estimate and takes off in canvas a count Trade Service item
  When the estimator choose to replace the Trade service item with company value discount multiplier Trade Service item
  Then the count based Trade service item should be replaced with the company value net price length based Trade service item in the Audit Trail 

  Examples:
  | regionIndustry | MyContent                  | 
  | USElec         | Item Library-Trade Service | 

Scenario: Replace Length based Trade Service item with Length based Trade Service item with company value for labor in a NECA estimate
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a length based Trade Service
  And the estimator creates an estimate with NECA labor and takes off in canvas a length based Trade Service item 
  When the estimator choose to replace the Trade service item with company value labor Trade Service item
  Then the Audit Trail Grid contains the Trade Service item with Neca Labor

   Examples:
  | regionIndustry | MyContent                  | 
  | USElec         | Item Library-Trade Service | 
