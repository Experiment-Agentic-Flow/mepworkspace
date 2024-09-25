@Ignore
Feature: Typicals

Tests to verify typicals functionality

Scenario:Create Typicals entering Typical Name
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based custom item and length based custom item
  When the estimator creates a typical
  Then created typical should be displayed in audit trail grid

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
  When the estimator deletes an item from typical item grid and creats typical
  Then deleted item should be displayed in audit trail grid

Examples:
  | regionIndustry |
  | USElec        |
