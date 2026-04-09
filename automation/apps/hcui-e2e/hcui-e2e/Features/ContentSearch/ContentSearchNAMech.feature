Feature: ContentSearchNAMech

	Tests for Search and Takeoff NA Mech items in full screen mode

Scenario: Search and Takeoff NA Mech MCAA count based Trade Service item in full screen
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, MCAA estimate and clicks the takeoff without drawings button
  When the estimator searches for NA Mech count based Trade Service
  And the estimator takes off the NA Mech count based Trade Service content
  Then the Audit Trail Grid contains the NA Mech count based Trade Service item

Examples:
  | regionIndustry |
  | USMech         |

@p1 @willow
Scenario: Search and Takeoff NA Mech MCAA length based Trade Service item in full screen
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, MCAA estimate and clicks the takeoff without drawings button
  When the estimator searches for NA Mech length based Trade Service
  And the estimator takes off the NA Mech length based Trade Service content
  Then the Audit Trail Grid contains the NA Mech length based Trade Service item

Examples:
  | regionIndustry |
  | USMech         |

