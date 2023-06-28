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


