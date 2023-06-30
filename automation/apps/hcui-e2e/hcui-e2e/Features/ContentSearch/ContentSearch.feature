Feature: ContentSearch

	Tests for Content Search

@contentSearch
Scenario: Search and Take Off a count based Trade Service item in full screen
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the take off without drawings button
  When the estimator searches for a count based Trade Service
  And the estimator takes off the Trade Service content
  Then the Audit Trail Grid contains the count based Trade Service item

Examples:
  | regionIndustry |
  | USElec         |

@contentSearch
Scenario: Cancel full screen take off for a count based Trade Service item 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the take off without drawings button
  When the estimator searches for a count based Trade Service
  And the estimator cancels take off 
  Then the Audit Trail Grid does not contain any item

Examples:
  | regionIndustry |
  | USElec         |

@contentSearch
Scenario: Search and Take Off a count based assembly in full screen
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the take off without drawings button
  When the estimator searches for a count based assembly
  And the estimator takes off the count based assembly content
  Then the Audit Trail Grid contains the count based assembly item

Examples:
  | regionIndustry |
  | USElec         |
  
@contentSearch
Scenario: Cancel full screen take off for a count based Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the take off without drawings button
  When the estimator searches for a count based assembly
  And the estimator cancels assembly take off
  Then the Audit Trail Grid does not contain any item

Examples:
  | regionIndustry |
  | USElec         |

@contentSearch
Scenario: Content Search for NA Elec length based Assemblies
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the take off without drawings button
  When the estimator searches for length based assembly content
  And the estimator takes off the length based assembly content
  Then the length based assembly content is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |
  
@contentSearch
Scenario: Cancel Content Search for NA Elec length based Assemblies
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the take off without drawings button
  When the estimator searches for length based assembly content
  And the estimator cancels length based assembly take off
  Then the length based assembly content is not displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@contentSearch
Scenario: Content Search for NA Elec length and count based Assemblies
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the take off without drawings button
  When the estimator searches for length and count based assembly content
  And the estimator takes off the length and count based assembly content
  Then the length and count based assembly content is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |
  
@contentSearch
Scenario: Cancel Content Search for NA Elec length and count based Assemblies
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the take off without drawings button
  When the estimator searches for length and count based assembly content
  And the estimator cancels length and count based assembly take off
  Then the length and count based assembly content is not displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@contentSearch
Scenario: Takeoff a length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the take off without drawings button
  When the estimator searches for length based Trade Service item
  And the estimator takes off the length based Trade Service item
  Then the length based Trade Service item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@contentSearch
Scenario: Cancel Takeoff a length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the take off without drawings button
  When the estimator searches for length based Trade Service item
  And the estimator cancels the length based Trade Service item
  Then the length based Trade Service item is not displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |
