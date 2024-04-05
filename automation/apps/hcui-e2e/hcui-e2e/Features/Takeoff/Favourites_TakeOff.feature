Feature: Favorites TakeOff
 
Scenario: Create a Favorite item and take off

  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And the estimator adds the item to the favourites list from Item Library
  And the estimator takeoff a favorite item
  Then the item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Create a Favorite Trade Service and take off

  Given the estimator for <regionIndustry> has logged in
  When the estimator adds items to a Favorites List
  And the estimator takeoff a favorite item
  Then the favorite Trade Service item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |
 
Scenario: Create a Favorite Assemblies and take off

  Given the estimator for <regionIndustry> has logged in
  When the estimator adds the item to the favourites list from Assemblies
  And the estimator take off a favorite Assembly item
  Then the favorite Assembly item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Create a length based item in the favorites and take off

  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a length based item in an item list
  And the estimator adds the item to the favourites list from Item Library
  And the estimator takeoff a favorite item
  Then the Length Based item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

########################################################################################################################################### 

# Ignoring the below scenarios because the related feature is still in development

############################################################################################################################################

@ignore
Scenario: Full screen Takeoff a favorite Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a count based Trade Service item from Favorites in Fullscreen Takeoff
  Then the favorite Trade Service item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@ignore
Scenario: Full screen Takeoff a favorite length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a length based Trade Service item from Favorites in Fullscreen Takeoff
  Then the favorite length based Trade Service item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@ignore
Scenario: Full screen Takeoff a favorite Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Count based Item Library item from Favorites in Full screen Takeoff
  Then the item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@ignore
Scenario: Full screen Takeoff a favorite Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Length based Item Library item from Favorites in Full screen Takeoff
  Then the Length Based item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@ignore
Scenario: Full screen Takeoff an assembly by adding a favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a length based Trade service item to favorite
  When the estimator takeoff after adding a length based new Favorites item to a Length only assembly
  Then the Audit trail is displayed with the custom length only Assembly

Examples:
  | regionIndustry |
  | USElec         |

@ignore
Scenario: Full screen Takeoff an assembly by adding a favorite Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a length based Item Library item to favorite
  When the estimator takeoff after adding a length based new Favorites item to a Length only assembly
  Then the custom length only Assembly is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

 @ignore
Scenario: Full screen Takeoff a favorite assembly 
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a length and count based Assembly from Favorites in Full screen Takeoff
  Then the length and count based Assembly is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@ignore
Scenario: Full screen Takeoff a Trimble Recommended list
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Trimble Recommended list
  Then the Trimble Recommended list item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |
