Feature: Update quantity in Audit Trail after annotation changes

Change annotation and update quantity in Audit Trail

@p1 @phoenix
Scenario: Estimator moves a point of a  Length based Trade Service in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator takeoff and commit a length based Trade Service from takeoff panel in Primary Application Window
   When the estimator moves a point to a new location
   Then the updated details for the length based Trade Service item are displayed in audit trail

     Examples:
		  | regionIndustry |
		  | USElec         |

@p1 @phoenix
Scenario: Estimator deletes a point of a Count based Trade Service in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator takeoff and commit a count based Trade Service from takeoff panel in Primary Application Window
   When the estimator deletes a point
   Then the updated details for the count based Trade Service item are displayed in audit trail

     Examples:
      | regionIndustry |
      | USElec         |

@p1 @phoenix
Scenario: Estimator uses Add To Run to add a point of a Length based Trade Service in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator takeoff and commit a length based Trade Service from takeoff panel in Primary Application Window
   When the estimator adds a point to the length annotation
   Then the updated details for the length increased by add to run are displayed in audit trail
    
     Examples:
      | regionIndustry |
      | USElec         |
   
@p1 @phoenix
Scenario: Estimator uses Add Point to insert a point in a Length based Trade Service in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator takeoff and commit a length based Trade Service from takeoff panel in Primary Application Window
   When the estimator Adds Point into the length annotation
   Then the updated details for the length with add point are displayed in audit trail

        Examples:
      | regionIndustry |
      | USElec         |

@p1 @phoenix
Scenario: Estimator excludes a point of a Count based Trade Service in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator takeoff and commit a three point count based Trade Service from takeoff panel in Primary Application Window
   When the estimator excludes a point
   Then the updated details for the exclude point count based Trade Service item are displayed in audit trail

     Examples:
      | regionIndustry |
      | USElec         |

@p1 @phoenix
Scenario: Estimator includes a point of a Count based Trade Service in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator takeoff and commit a three point count based Trade Service from takeoff panel in Primary Application Window
   When the estimator excludes a point
   And the estimator includes a point
   Then the updated details for the include point count based Trade Service item are displayed in audit trail

     Examples:
      | regionIndustry |
      | USElec         |

@p1 @phoenix
Scenario: Estimator excludes a segment of a Length based Trade Service in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator takeoff and commit a two segment length based Trade Service from takeoff panel in Primary Application Window
   When the estimator excludes a segment
   Then the updated details for the exclude segment length based Trade Service item are displayed in audit trail

     Examples:
      | regionIndustry |
      | USElec         |

@p1 @phoenix
Scenario: Estimator includes a segment of a Length based Trade Service in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator takeoff and commit a two segment length based Trade Service from takeoff panel in Primary Application Window
   When the estimator excludes a segment
   And the estimator includes a segment
   Then the updated details for the include segment length based Trade Service item are displayed in audit trail

     Examples:
      | regionIndustry |
      | USElec         |


