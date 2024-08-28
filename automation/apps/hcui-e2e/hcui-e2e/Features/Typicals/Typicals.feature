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
