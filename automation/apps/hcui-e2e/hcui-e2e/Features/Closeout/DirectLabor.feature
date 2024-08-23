Feature: DirectLabor

Tests to verify Closeout - Direct Labor - Average Crew Rate & Calculated Crew Rate functionality

Scenario:Add Average Crew Rate for Direct Labor
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  When the estimator adds average crew rate for direct labor
  Then all totals should be calculated correctly based on added values

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Edit Average Crew Rate for Direct Labor
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  And the estimator adds average crew rate for direct labor
  When the estimator edits average crew rate for direct labor
  Then all totals should be calculated correctly based on edited values

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Delete Average Crew Rate for Direct Labor
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  And the estimator adds average crew rate for direct labor
  When the estimator deletes average crew rate for direct labor
  Then all totals should be calculated correctly

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Back to Labor link redirects to Labor page
 Given the estimator for <regionIndustry> has logged in
 And the estimator creates a project,estimate and navigates to closeout page
 And the estimator navigates to direct labor page
 When the estimator clicks on Back to Labor link
 Then the estimator gets navigated to labor page

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Direct Labor View link in Final Pricing redirects to Labor page
 Given the estimator for <regionIndustry> has logged in
 When the estimator navigates to Final Pricing page 
 And the estimator clicks on View link in Direct Labor section
 Then the estimator gets navigated to labor page 

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario:Add Calculated Crew Rate for Direct Labor
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  When the estimator adds calculated crew rate for direct labor
  Then all Calculated Crew Rate totals should be calculated correctly

Examples:
  | regionIndustry |
  | USElec         |

  Scenario:Edit Calculated Crew Rate for Direct Labor
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  And the estimator adds calculated crew rate for direct labor
  When the estimator edits calculated crew rate for direct labor
  Then all Calculated Crew Rate edited totals should be calculated correctly

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Delete Calculated Crew Rate for Direct Labor
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  And the estimator adds calculated crew rate for direct labor
  When the estimator deletes calculated crew rate for direct labor
  Then all Deleted Calculated Crew Rate totals should be calculated correctly
 
  Examples:
  | regionIndustry |
  | USElec         |
