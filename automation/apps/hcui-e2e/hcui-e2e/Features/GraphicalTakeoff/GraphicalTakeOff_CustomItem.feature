Feature: GraphicalTakeOff_CustomItem

Tests for Graphical TakeOff of Custom Item

@p1 @willow
Scenario: Graphical TakeOff a count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a multipage drawing
  When the estimator takeoff a count based custom item
  Then the Audit Trail contains the count based custom item

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical TakeOff a length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a multipage drawing
  When the estimator takeoff a length based custom item
  Then the Audit Trail contains the length based custom item

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Cancel Graphical TakeOff for a count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a multipage drawing
  When the estimator cancels takeoff for a count based custom item
  Then the Audit Trail Grid does not contain any item

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Cancel Graphical TakeOff for a length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a multipage drawing
  When the estimator cancels takeoff for a length based custom item
  Then the Audit Trail Grid does not contain any item

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Undo Graphical TakeOff for a count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a multipage drawing
  When the estimator selects the count for a count based custom item, undo once and then takeoff
  Then the Audit Trail Grid contains the updated values for the count based Custom item

Examples:
  | regionIndustry |
  | USElec         |

@p1 @willow
Scenario: Undo Graphical TakeOff for a length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a multipage drawing
  When the estimator selects the length for a length based custom item, undo once and then takeoff
  Then the Audit Trail Grid contains the updated values for the length based Custom item

Examples:
  | regionIndustry |
  | USElec         |
