@ignore

# Ignoring this feature file because the related feature is still in development

Feature: GraphicalTakeoff_Favorites

Graphical Takeoff a Favorite item

Scenario: Graphical TakeOff a favorite count based Trade Service
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Count based Trade Service item from New Favorites in Graphical Takeoff
  Then the new favorite count based Trade Service item is displayed in the audit trail
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical TakeOff a favorite length based Trade Service
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Length based Trade Service item from New Favorites in Graphical Takeoff
  Then the new favorite length based Trade Service item is displayed in the audit trail after graphical takeoff

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical TakeOff a favorite Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Count based Item Library item from Favorites in Graphical Takeoff
  Then the Count based Item Library item  is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical TakeOff a favorite Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Length based Item Library item from Favorites in Graphical Takeoff
  Then the Length based Item Library item  is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical Takeoff an assembly by adding a favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a count based Trade service item to favorite
  When the estimator takeoff after adding a count based Favorites item to a Length only assembly
  Then the Audit trail is displayed with the custom length and count assembly

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical Takeoff an assembly by adding a favorite Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a count based Item Library item to favorite
  When the estimator takeoff after adding a count based Favorites item to a Length only assembly
  Then the custom length and count assembly is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical Takeoff a favorite Trimble assembly
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a length and count Assembly from Favorites in Graphical Takeoff
  Then the length and count Assembly is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical Takeoff a Trimble Recommended list
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Trimble Recommended list in Graphical Takeoff
  Then the Audit Trail is displayed with the Trimble Recommended list item

Examples:
  | regionIndustry |
  | USElec         |
