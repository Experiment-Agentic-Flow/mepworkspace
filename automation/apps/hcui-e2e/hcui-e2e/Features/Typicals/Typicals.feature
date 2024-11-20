@Ignore
Feature: Typicals

Tests to verify typicals functionality

Scenario:Create Typical assigning quantity to the company wbs tag
  Given the estimator for <regionIndustry> has logged in
  And the estimator adds company wbs tag and creates an estimate with items in full screen
  When the estimator creates a typical
  Then created typical should be displayed in audit trail grid
  And items added to typicals with quantity for company wbs tag doesn't exist in Audit Trail grid

Examples:
  | regionIndustry |
  | USElec        |

Scenario:Create Typical assigning quantity to the estimate wbs tag
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate with wbs tag and items in full screen 
  When the estimator creates a typical 
  Then created typical should be displayed in audit trail grid
  And items added to typicals doesn't exist in Audit Trail grid

Examples:
  | regionIndustry |
  | USElec        |

Scenario:Delete Item from Typicals Item Grid - Item deleted from Typical Item grid
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based custom item and length based custom item
  When the estimator deletes an item from typical item grid
  Then deleted item should not be displayed in typical item grid

Examples:
  | regionIndustry |
  | USElec        |

Scenario:Delete Item from Typicals Item Grid - Item available in audit trail grid
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based custom item and length based custom item
  When the estimator deletes an item from typical item grid and creates typical
  Then deleted item should be displayed in audit trail grid

Examples:
  | regionIndustry |
  | USElec        |

Scenario:Add Item to existing Typicals
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a typical in an estimate 
  When the estimator adds an item to existing typical
  Then typical should be updated in audit trail grid
  And items added to typicals doesn't exist in Audit Trail grid

Examples:
  | regionIndustry |
  | USElec        |

Scenario:Delete Typicals
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate with wbs tag and items in full screen
  And the estimator creates a typical
  When the estimator deletes a typical
  Then deleted typical should not be displayed in audit trail grid

  Examples:
  | regionIndustry |
  | USElec        |
