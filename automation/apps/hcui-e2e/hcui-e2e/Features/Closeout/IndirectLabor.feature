Feature: IndirectLabor

Tests to verify Closeout - Indirect Labor 

Scenario:Add Indirect Labor for Closeout
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to closeout indirect labor page
  When the estimator adds indirect labor
  Then indirect labor should be calculated based on added value

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Edit Indirect Labor for Closeout
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to closeout indirect labor page
  And the estimator adds indirect labor
  When the estimator edits indirect labor
  Then indirect labor should be calculated based on edited value

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Delete Indirect Labor for Closeout
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to closeout indirect labor page
  And the estimator adds indirect labor
  When the estimator deletes indirect labor
  Then indirect labor should be deleted from the grid

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Back to Labor link from indirect labor redirects to Labor page
 Given the estimator for <regionIndustry> has logged in
 And the estimator navigates to closeout indirect labor page
 When the estimator clicks on Back to Labor link from indirect labor page
 Then the estimator gets navigated to labor page

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Direct Labor View link in Final Pricing redirects to Labor page
 Given the estimator for <regionIndustry> has logged in
 When the estimator navigates to Final Pricing page 
 And the estimator clicks on View link in Indirect Labor section
 Then the estimator gets navigated to labor page 

  Examples:
  | regionIndustry |
  | USElec         |
