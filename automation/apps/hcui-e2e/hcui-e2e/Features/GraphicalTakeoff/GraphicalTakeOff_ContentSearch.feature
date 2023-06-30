Feature: GraphicalTakeOff_ContentSearch

Tests for GraphicalTakeOff after Content Search 

Scenario: Graphical Take Off a count based Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator take off a count based assembly
  Then the Audit Trail contains the count based assembly
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical Take Off a count based Trade Service
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator take off a count based Trade Service
  Then the Audit Trail contains the count based Trade Service
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Cancel Graphical Take Off for a count based Trade Service
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator cancels take off for a count based Trade Service
  Then the Audit Trail Grid does not contain any item
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Cancel Graphical Take Off for a count based Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator cancels take off for a count based Assembly
  Then the Audit Trail Grid does not contain any item
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Undo Graphical Take Off for a count based Trade Service
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator undo take off for a count based Trade Service
  Then the Audit Trail Grid contains the updated values for the count based Trade Service item

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Undo Graphical Take Off for a count based Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator undo take off for a count based Assembly
  Then the Audit Trail Grid contains the updated values for the count based Assembly item

Examples:
  | regionIndustry |
  | USElec         |


