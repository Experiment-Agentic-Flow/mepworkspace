Feature: ContentSearch
	Tests for Content Search

@contentSearch
Scenario: Content search in Trade Service, Luckins and IGH
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  When the estimator selects an option to continue without drawing
  And the estimator searches for content
  And the estimator takes off the content
  Then the content is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@contentSearch
Scenario: Cancel content search in Trade Service, Luckins and IGH
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  When the estimator selects an option to continue without drawing
  And the estimator searches for content
  And the estimator cancels take off
  Then the content is not displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@contentSearch
Scenario: Content Search for NA Elec Assemblies
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  When the estimator selects an option to continue without drawing
  And the estimator searches for assembly content
  And the estimator takes off the assembly content
  Then the assembly content is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@contentSearch
Scenario: Cancel Content Search for NA Elec Assemblies
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  When the estimator selects an option to continue without drawing
  And the estimator searches for assembly content
  And the estimator cancels assembly take off
  Then the content is not displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@contentSearch
Scenario: Content Search for NA Elec length based Assemblies
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  When the estimator selects an option to continue without drawing
  And the estimator searches for length based assembly content
  And the estimator takes off the length based assembly content
  Then the length based assembly content is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |
  
@contentSearch
Scenario: Cancel Content Search for NA Elec length based Assemblies
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  When the estimator selects an option to continue without drawing
  And the estimator searches for length based assembly content
  And the estimator cancels length based assembly take off
  Then the length based assembly content is not displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@contentSearch
Scenario: Content Search for NA Elec length and count based Assemblies
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  When the estimator selects an option to continue without drawing
  And the estimator searches for length and count based assembly content
  And the estimator takes off the length and count based assembly content
  Then the length and count based assembly content is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |
  
@contentSearch
Scenario: Cancel Content Search for NA Elec length and count based Assemblies
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  When the estimator selects an option to continue without drawing
  And the estimator searches for length and count based assembly content
  And the estimator cancels length and count based assembly take off
  Then the length and count based assembly content is not displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@contentSearch
Scenario: Takeoff a length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  When the estimator selects an option to continue without drawing
  And the estimator searches for length based Trade Service item
  And the estimator takes off the length based Trade Service item
  Then the length based Trade Service item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@contentSearch
Scenario: Cancel Takeoff a length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  When the estimator selects an option to continue without drawing
  And the estimator searches for length based Trade Service item
  And the estimator cancels the length based Trade Service item
  Then the length based Trade Service item is not displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |
