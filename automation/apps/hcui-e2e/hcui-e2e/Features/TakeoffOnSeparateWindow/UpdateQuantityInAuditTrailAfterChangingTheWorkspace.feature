Feature: Update Quantity in Audit Trail after changing the Workspace

Change workspace and update quantity in Audit Trail

Scenario: Estimator changes the scale of the workspace in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator draws a rectangular workspace 
   And the estimator takeoff a length based Trade Service in the workspace
   And the estimator clicks on Separate Windows button
   When the estimator changes the scale of the workspace where the annotation is present
   Then the length based Trade Service item is updated in the Audit Trail using the changed workspace scale 

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the size of the workspace in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator draws a rectangular workspace 
   And the estimator takeoff a length based Trade Service in the workspace
   And the estimator clicks on Separate Windows button
   When the estimator changes the size of the workspace where the annotation is present
   Then the length based Trade Service item is updated in the Audit Trail using the drawing scale

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes the workspace in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator draws a rectangular workspace 
   And the estimator takeoff a length based Trade Service in the workspace
   And the estimator clicks on Separate Windows button
   When the estimator deletes the workspace where the annotation is present
   Then the length based Trade Service item is updated in the Audit Trail using the drawing scale

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator moves the workspace of annotation in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator draws a rectangular workspace 
   And the estimator takeoff a length based Trade Service in the workspace
   And the estimator clicks on Separate Windows button
   When the estimator moves the workspace where the annotation is present
   Then the length based Trade Service item is updated in the Audit Trail using the drawing scale

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator moves the workspace to fit annotation in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator draws a rectangular workspace 
   And the estimator takeoff a length based Trade Service outside the workspace
   And the estimator clicks on Separate Windows button
   When the estimator moves the workspace to fit the annotation
   Then the length based Trade Service item is updated in the Audit Trail using the workspace scale 

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator resizes the workspace to fit annotation in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator draws a rectangular workspace 
   And the estimator takeoff a length based Trade Service outside the workspace
   And the estimator clicks on Separate Windows button
   When the estimator changes the size of the workspace to fit the annotation
   Then the length based Trade Service item is updated in the Audit Trail using the workspace scale

     Examples:
		  | regionIndustry |
		  | USElec         |

