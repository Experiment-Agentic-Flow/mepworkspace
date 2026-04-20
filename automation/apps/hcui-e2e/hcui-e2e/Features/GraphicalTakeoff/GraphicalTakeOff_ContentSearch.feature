Feature: GraphicalTakeOff_ContentSearch

Tests for GraphicalTakeOff after Content Search 

Scenario: Graphical TakeOff a count based Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff a count based assembly
  Then the Audit Trail contains the count based assembly
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical TakeOff a count based Trade Service
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff a count based Trade Service
  Then the Audit Trail contains the count based Trade Service
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Cancel Graphical TakeOff for a count based Trade Service
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator cancels takeoff for a count based Trade Service
  Then the Audit Trail Grid does not contain any item
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Cancel Graphical TakeOff for a count based Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator cancels takeoff for a count based Assembly
  Then the Audit Trail Grid does not contain any item
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Undo Graphical TakeOff for a count based Trade Service
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator selects the count for a count based Trade Service, undo once and then takeoff
  Then the Audit Trail Grid contains the updated values for the count based Trade Service item

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Undo Graphical TakeOff for a count based Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator selects the count for a count based Assembly, undo once and then takeoff
  Then the Audit Trail Grid contains the updated values for the count based Assembly item

Examples:
  | regionIndustry |
  | USElec         |

@p1 @willow
Scenario: Graphical TakeOff a length based Trade Service
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff a length based Trade Service
  Then the Audit Trail contains the length based Trade Service
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical TakeOff a length based Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff a length based assembly
  Then the Audit Trail contains the length based assembly
  
Examples:
  | regionIndustry |
  | USElec         |

@p1 @willow
Scenario: Graphical TakeOff a length and count based Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff a length and count based assembly
  Then the Audit Trail contains the length and count based assembly
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Cancel Graphical TakeOff for a length based Trade Service
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator cancels takeoff for a length based Trade Service
  Then the Audit Trail Grid does not contain any item
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Cancel Graphical TakeOff for a length based Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator cancels takeoff for a length based assembly
  Then the Audit Trail Grid does not contain any item
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Cancel Graphical TakeOff for a length and count based Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator cancels takeoff for a length and count based assembly
  Then the Audit Trail Grid does not contain any item
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Undo Graphical TakeOff for a length based Trade Service
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator selects the length for a length based Trade Service, undo once and then takeoff
  Then the Audit Trail contains the length based Trade Service

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Undo Graphical TakeOff for a length based Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator selects the length for a length based Assembly, undo once and then takeoff
  Then the Audit Trail contains the length based assembly

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Undo Graphical TakeOff for a length and count based Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator selects the length and count for a LnC based Assembly, undo once and then takeoff
  Then the Audit Trail Grid contains the updated values for the length and count based Assembly item

Examples:
  | regionIndustry |
  | USElec         |

