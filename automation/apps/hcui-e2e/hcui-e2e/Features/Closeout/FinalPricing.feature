Feature: FinalPricing

Tests to verify Closeout - Final Pricing

Scenario:Add Adjustment to General Expenses 
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to Final Pricing page after takenoff an item and added general expenses
  When the estimator adds an adjustment to general expenses
  Then Final General Expense, Project Total, Total Labor Hours should be calculated correctly

Examples:
  | regionIndustry |
  | USElec         |

  Scenario:Edit Adjustment to General Expenses 
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to Final Pricing page after takenoff an item and added general expenses
  When the estimator Edit an adjustment to general expenses
  Then Final General Expense, Project Total, Total Labor Hours should be updated correctly

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Add Adjustment to Rental Equipment 
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to Final Pricing page after takenoff an item and added rental equipment
  When the estimator adds an adjustment to rental equipment
  Then Final Rental Equipment, Project Total, Total Labor Hours should be calculated correctly

Examples:
  | regionIndustry |
  | USElec         |

  Scenario:Edit Adjustment to  Rental Equipment 
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to Final Pricing page after takenoff an item and added rental equipment
  When the estimator Edit an adjustment to rental equipment
  Then Final Rental Equipment, Project Total, Total Labor Hours should be updated correctly

Examples:
  | regionIndustry |
  | USElec         |

  Scenario:Add Adjustment to Subcontractors
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to Final Pricing page after takenoff an item and added subcontractors
  When the estimator adds an adjustment to subcontractors
  Then Final subcontractors, Project Total, Total Labor Hours should be calculated correctly

Examples:
  | regionIndustry |
  | USElec         |

  Scenario:Edit Adjustment to  Subcontractors 
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to Final Pricing page after takenoff an item and added subcontractors
  When the estimator Edit an adjustment to subcontractors
  Then Final subcontractors, Project Total, Total Labor Hours should be updated correctly

Examples:
  | regionIndustry |
  | USElec         |
