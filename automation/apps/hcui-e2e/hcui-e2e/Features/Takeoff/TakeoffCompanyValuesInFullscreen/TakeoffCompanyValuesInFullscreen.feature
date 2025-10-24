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

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem      |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Takeoff a Trade Service item with company labor in full screen with Trimble Labor
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a Trade Service item
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  When the estimator searches for Trade Service item with company labor
  And the estimator takes off the Trade Service item with company labor
  Then the Audit Trail Grid contains the Trade Service item with company labor

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem         |
  | USElec         | Item Library-Trade Service       |Trade Service |

Scenario: Takeoff Trimble Assembly item with company labor in full screen
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a Trade Service item specific to a Trimble Assembly 
  When the estimator creates an estimate and takes off the Trimble Assembly with Company Labor
  Then the Audit Trail Grid contains the Trimble Assembly with company labor item

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trimble Assembly |

Scenario: Takeoff Trimble Assembly item with company labor in full screen With Neca Labor
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a Trade Service item specific to a Trimble Assembly 
  When the estimator creates an estimate with Neca Labor and takes off the Trimble Assembly with Company Labor
  Then the Audit Trail Grid contains the Trimble Assembly with Neca labor 

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trimble Assembly |

Scenario: Takeoff a Favorites  item with company net price in full screen 
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for net price for a Trade Service item
  When the estimator creates an estimate and takeoff a Favorite with an item with company net price
  Then the Audit Trail Grid contains the Favorite item with company net price

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem      |
  | USElec         | Item Library-Trade Service | Trade Service |

  Scenario: Takeoff a Favorites item with company labor in full screen with Trimble Labor
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a Trade Service item
  When the estimator creates an estimate and takeoff a Favorite with an item with company labor
  Then the Audit Trail Grid contains the Favorite item with company labor

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem      |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Takeoff a Trade Service item with company net price and update with user price in Summary 
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for net price for a Trade Service item
  And the estimator creates an estimate and takeoff a Trade Service item with company net price
  When the estimator updates the company net price with user net price in Summary
  Then the Summary and Audit Trail values are calculated using user price values

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem      |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Takeoff a Trade Service item with company labor and update with user labor in Summary 
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a Trade Service item
  And the estimator creates an estimate and takeoff a Trade Service item with company labor
  When the estimator updates the company labor with user labor in Summary
  Then the Summary and Audit Trail values are calculated using user labor values

  Examples:
  | regionIndustry | MyContent                  | TypeOfItem      |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Retakeoff a Trade Service item after adding company net price

  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate and takeoff a Trade Service item
  And selects the menu from <MyContent>
  And the estimator adds company value for net price for a Trade Service item
  When the estimator retakeoff the same Trade Service item
  Then the original price values are used in Audit Trail and Summary 

    Examples:
  | regionIndustry | MyContent                  | TypeOfItem      |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Retakeoff a Trade Service item after adding company labor 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate and takeoff a Trade Service item
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a Trade Service item
  When the estimator retakeoff the same Trade Service item
  Then the original labor values are used in Audit Trail and Summary  

    Examples:
  | regionIndustry | MyContent                  | TypeOfItem      |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Retakeoff a Trade Service item after editing net price in Summary
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate and takeoff a Trade Service item
  And the estimator edits net price in Summary
  When the estimator retakeoff the same Trade Service item
  Then the edited net price values are used in Audit Trail for the retakeoff item 

    Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Retakeoff a Trade Service item after editing labor in Summary
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate and takeoff a Trade Service item
  And the estimator edits labor in Summary
  When the estimator retakeoff the same Trade Service item
  Then the edited labor values are used in Audit Trail for the retakeoff item 

    Examples:
  | regionIndustry | MyContent                  | TypeOfItem |
  | USElec         | Item Library-Trade Service | Trade Service |

Scenario: Replace Count based Trade Service item with Count based Trade Service item with company net price
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for net price for a count based Trade Service item
  And the estimator creates an estimate and takeoff a count based Trade Service item
  When the estimator choose to replace the Trade service item with company value net price Trade Service item
  Then the count based Trade service item should be replaced with the company value net price count based Trade service item in the Audit Trail 

  Examples:
  | regionIndustry | MyContent                  | 
  | USElec         | Item Library-Trade Service | 

Scenario: Replace Length based Trade Service item with Count based Trade Service item with company labor
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator adds company value for labor for a count based Trade Service item
  And the estimator creates an estimate and takeoff a length based Trade Service item
  When the estimator choose to replace the length based Trade service item with company value labor count based Trade Service item
  Then the length based Trade service item should be replaced with the company value labor count based Trade service item in the Audit Trail 

 Examples:
  | regionIndustry | MyContent                  |
  | USElec         | Item Library-Trade Service |

