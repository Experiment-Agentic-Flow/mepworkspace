Feature: CompanyWBS

Tests to verify Company WBS

Scenario:Add Tag to Company WBS
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to My Content - Work Breakdown
  When the estimator adds new tag in area category
  Then tag should be added in the area category grid

Examples:
  | regionIndustry |
  | USElec        |

Scenario:Delete Tag from Company WBS
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to My Content - Work Breakdown
  And the estimator adds new tag in area category
  When the estimator deletes the tag
  Then tag should be deleted from the grid

Examples:
  | regionIndustry |
  | USElec         |


Scenario:Takeoff an item with added Company WBS
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to My Content - Work Breakdown
  When the estimator takeoff a estimate item with wbs
  Then estimate item displayed with right wbs in audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Created company wbs tag available in estimate wbs
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to company wbs and adds new tag in area category
  When the estimator has created a project,estimate and navigates to estimate wbs
  And the estimate clicks on area category
  Then company wbs is copied to estimate wbs

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Company wbs tag created in one category is not available in other categories
  Given the estimator for <regionIndustry> has logged in
  When the estimator navigates to company wbs and adds new tag in area category
  Then tag created in company wbs area category is not available in phase and system category

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Able to create company wbs tag with same name in all categories
  Given the estimator for <regionIndustry> has logged in
  When the estimator navigates to company wbs and adds new tag in area category
  Then the estimator adds same company wbs tag in phase and system category

Examples:
  | regionIndustry |
  | USElec         |
