@ignore

# Ignoring this feature file because the related feature is still in development

Feature: Favorites TakeOff
 
Scenario: Full screen Takeoff a favorite Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a count based Trade Service item from Favorites in Fullscreen Takeoff
  Then the favorite Trade Service item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Full screen Takeoff a favorite length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a length based Trade Service item from Favorites in Fullscreen Takeoff
  Then the favorite length based Trade Service item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Full screen Takeoff a favorite Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Count based Item Library item from Favorites in Full screen Takeoff
  Then the item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Full screen Takeoff a favorite Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Length based Item Library item from Favorites in Full screen Takeoff
  Then the Length Based item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Full screen Takeoff an assembly by adding a favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a length based Trade service item to favorite
  When the estimator takeoff after adding a length based new Favorites item to a Length only assembly
  Then the Audit trail is displayed with the custom length only Assembly

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Full screen Takeoff an assembly by adding a favorite Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a length based Item Library item to favorite
  When the estimator takeoff after adding a length based new Favorites item to a Length only assembly
  Then the custom length only Assembly is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Full screen Takeoff a favorite assembly 
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a length and count based Assembly from Favorites in Full screen Takeoff
  Then the length and count based Assembly is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Full screen Takeoff a Trimble Recommended list
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Trimble Recommended list
  Then the Trimble Recommended list item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |
