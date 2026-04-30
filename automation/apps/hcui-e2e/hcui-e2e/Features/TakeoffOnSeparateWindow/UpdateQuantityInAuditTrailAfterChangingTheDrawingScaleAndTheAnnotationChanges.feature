Feature: UpdateQuantityInAuditTrailAfterChangingTheDrawingScaleAndTheAnnotationChanges

Change drawing scale and change annotation and check updated quantity in Audit Trail

@p1 @phoenix
Scenario: Estimator changes the drawing scale and move a point of linked length annotation 
   Given the estimator for <regionIndustry> has logged in
   And the estimator draws a default scale rectangular workspace with length based annotation within workspace and Separates Windows
   When the estimator updates the scale of the workspace to none default
   And  the estimator moves a point to a new location
   Then the length based Trade Service item is updated in the Audit Trail using the workspace scale and new annotation length


     Examples:
		  | regionIndustry |
		  | USElec         |
      
@p1 @phoenix
Scenario: Estimator changes the drawing scale and deletes a point of linked length annotation 
   Given the estimator for <regionIndustry> has logged in
   And the estimator draws a default scale rectangular workspace with a two segment length based annotation within workspace and Separates Windows
   When the estimator updates the scale of the workspace to none default
   And the estimator deletes third point
   Then the length based Trade Service item is updated in the Audit Trail using the changed workspace scale and deleted point

     Examples:
		  | regionIndustry |
		  | USElec         |

@p1 @phoenix
Scenario: Estimator changes the drawing scale and uses Add to Run to add a point to a Length based Trade Service
   Given the estimator for <regionIndustry> has logged in
   And the estimator draws a default scale rectangular workspace with length based annotation within workspace and Separates Windows
   When the estimator updates the scale of the workspace to none default
   And the estimator adds a point to the length annotation
   Then the length based Trade Service item is updated in the Audit Trail using the changed workspace scale and added point

     Examples:
		  | regionIndustry |
		  | USElec         |
       
@p1 @phoenix
Scenario: Estimator changes the drawing scale and uses Add Point to insert a point in a Length based Trade Service
   Given the estimator for <regionIndustry> has logged in
   And the estimator draws a default scale rectangular workspace with length based annotation within workspace and Separates Windows
   When the estimator updates the scale of the workspace to none default
   When the estimator Adds Point into the length annotation
   Then the length based Trade Service item is updated in the Audit Trail using the changed workspace scale and with inserted point 

     Examples:
		  | regionIndustry |
		  | USElec         |

@p1 @phoenix
Scenario: Estimator changes the drawing scale and excludes a segment of a Length based Trade Service
   Given the estimator for <regionIndustry> has logged in
   And the estimator draws a default scale rectangular workspace with a two segment length based annotation within workspace and Separates Windows
   When the estimator updates the scale of the workspace to none default
   And the estimator excludes a segment
   Then the length based Trade Service item is updated in the Audit Trail using the changed workspace scale and exclude segment length based Trade Service item

     Examples:
		  | regionIndustry |
		  | USElec         |

@p1 @phoenix
Scenario: Estimator changes the drawing scale and includes a segment of a Length based Trade Service
   Given the estimator for <regionIndustry> has logged in
   And the estimator draws a default scale rectangular workspace with a two segment length based annotation within workspace and Separates Windows
   When the estimator updates the scale of the workspace to none default
   And the estimator excludes a segment
   And the estimator includes a segment
   Then the length based Trade Service item is updated in the Audit Trail using the changed workspace scale and include segment length based Trade Service item

     Examples:
		  | regionIndustry |
		  | USElec         |

