Feature: Update Quantity in Audit Trail after changing the Workspace

Change workspace and update quantity in Audit Trail

Scenario: Estimator changes the scale of the workspace in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator draws a default scale rectangular workspace with length based annotation within workspace and Separates Windows
   When the estimator updates the scale of the workspace to none default
   Then the length based Trade Service item is updated in the Audit Trail using the changed workspace scale 

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the size of the workspace in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator draws a default scale rectangular workspace with length based annotation within workspace and Separates Windows
   When the estimator changes the size of the workspace
   Then the length based Trade Service item is updated in the Audit Trail using the drawing scale

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes the workspace in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator draws a default scale rectangular workspace with length based annotation within workspace and Separates Windows
   When the estimator deletes the workspace
   Then the length based Trade Service item is updated in the Audit Trail using the drawing scale

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator moves the workspace of annotation in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator draws a default scale rectangular workspace with length based annotation within workspace and Separates Windows
   When the estimator moves the workspace
   Then the length based Trade Service item is updated in the Audit Trail using the drawing scale

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator moves the workspace to fit annotation in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator draws a default scale rectangular workspace with length based annotation outside workspace and Separates Windows
   When the estimator moves the workspace to fit the annotation
   Then the length based Trade Service item is updated in the Audit Trail using the workspace scale 

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator resizes the workspace to fit annotation in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator draws a default scale rectangular workspace with length based annotation outside workspace and Separates Windows
   When the estimator changes the size of the workspace to fit the annotation
   Then the length based Trade Service item is updated in the Audit Trail using the workspace scale

     Examples:
		  | regionIndustry |
		  | USElec         |

