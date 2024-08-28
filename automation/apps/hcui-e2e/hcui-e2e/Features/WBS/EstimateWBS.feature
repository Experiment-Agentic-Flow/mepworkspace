Feature: EstimateWBS

Tests to verify Estimate WBS

Scenario:Add Tag to Estimate WBS
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created a company wbs,project and estimate
  When the estimator navigates to estimate level wbs
  And the estimator adds new estimate level wbs tag in area category
  Then estimate level wbs tag should be added in the area category grid

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Delete Tag from Estimate WBS
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created a company wbs,project and estimate
  And the estimator navigates to estimate level wbs and adds new tag in area category
  When the estimator deletes estimate level wbs tag
  Then estimate level wbs tag should be deleted from the grid

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Takeoff an item with added Estimate WBS
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created a company wbs,project and estimate
  When the estimator takeoff an item with estimate level wbs
  Then estimate item displayed with right estimate level wbs in audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Created estimate wbs tag not available in company wbs
  Given the estimator for <regionIndustry> has logged in
  And the estimator created project,estimate and adds new tag in area category
  When the estimator navigates to company wbs
  And the estimate clicks on area category
  Then estimate wbs tag is not available in company wbs

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Estimate wbs tag created in one category is not available in other categories
  Given the estimator for <regionIndustry> has logged in
  When the estimator created project,estimate and adds new tag in area category
  Then tag created in estimate wbs area category is not available in phase and system category

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Able to create estimate wbs tag with same name in all categories
  Given the estimator for <regionIndustry> has logged in
  When the estimator created project,estimate and adds new tag in area category
  Then the estimator adds same tag in estimate wbs phase and system category

Examples:
  | regionIndustry |
  | USElec         |
