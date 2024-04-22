Feature: Sub-Contractors

Tests to verify Closeout - Sub-Contractors

Scenario:Add Sub-Contractor Group and Quote
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  When the estimator adds a sub-contractor group and quote
  Then the sub-contractor group should be added and totals should be calculated

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Delete Sub-Contractor Quote
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  And the estimator adds a sub-contractor group and quote
  When the estimator deletes the quote
  Then the sub-contractor quote should be deleted

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Delete Sub-Contractor Group
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  And the estimator adds a sub-contractor group and quote
  When the estimator deletes the sub-contractor group
  Then the sub-contractor group should be deleted

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Sub-Contractors View link in Final Pricing redirects to Sub-Contractors page
 Given the estimator for <regionIndustry> has logged in
 When the estimator navigates to Final Pricing page 
 And the estimator clicks on View link in Sub-Contractors section
 Then the estimator gets navigated to sub-contractors page 

  Examples:
  | regionIndustry |
  | USElec         |
