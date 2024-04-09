Feature: BreakdownFactoring

Tests to verify Closeout - Breakdown Factoring

Scenario:Verify Default Global Factor for Breakdown Factoring
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  When the estimator navigates to labor breakdown factoring page
  Then all totals should be calculated correctly based on default global factor value

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Edit Global Factor for Breakdown Factoring
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  When the estimator edits global factor for breakdown factoring
  Then all totals should be calculated correctly based on edited global factor value

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Back to Labor link redirects to Labor page
 Given the estimator for <regionIndustry> has logged in
 And the estimator creates a project,estimate and navigates to closeout page
 And the estimator navigates to labor breakdown factoring page
 When the estimator clicks on Back to Labor link from breakdown factoring page
 Then the estimator gets navigated to labor page

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Breakdown Factoring View link in Final Pricing redirects to Labor page
 Given the estimator for <regionIndustry> has logged in
 When the estimator navigates to Final Pricing page 
 And the estimator clicks on View link in Breakdown Factoring section
 Then the estimator gets navigated to labor page 

  Examples:
  | regionIndustry |
  | USElec         |

Scenario:Add a Drawing Breakdown
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  And the estimator navigates to labor breakdown factoring page
  When the estimator adds a drawing breakdown
  Then drawing breakdown should be calculated based on default drawing factor value

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Edit Drawing Breakdown
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  And the estimator navigates to labor breakdown factoring page
  And the estimator adds a drawing breakdown
  When the estimator edits drawing factor for drawing breakdown
  Then drawing breakdown should be calculated based on edited drawing factor value

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Delete Drawing Breakdown
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  And the estimator navigates to labor breakdown factoring page
  And the estimator adds a drawing breakdown
  When the estimator deletes drawing breakdown
  Then drawing breakdown should be deleted

Examples:
  | regionIndustry |
  | USElec         |
