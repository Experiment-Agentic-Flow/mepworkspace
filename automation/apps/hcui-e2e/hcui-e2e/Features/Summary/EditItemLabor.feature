Feature: EditItemLabor
  Edit item labor tests

Scenario: Edit labor - custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the estimator creates a custom item
  And the estimator navigates to Summary
  When the estimator edits labor for the custom item
  Then the total labor on grid and total labor on the footer for the custom item is correct

  Examples:
    | regionIndustry |
    | USElec         |

Scenario: Edit labor - DB content Trade Service, Luckins, IGH
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the estimator searches for content
  And the estimator takes off the content
  And the estimator navigates to Summary
  When the estimator edits labor for the content search item
  Then the total labor on grid and total labor on the footer for the content search item is correct

  Examples:
    | regionIndustry |
    | USElec         |

Scenario: Edit labor - Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the estimator searches for assembly
  And the estimator takes off the assembly content
  And the estimator navigates to Summary
  When the estimator edits labor for the assembly item
  Then the total labor on grid and total labor on the footer for the assembly item is correct

  Examples:
    | regionIndustry |
    | USElec         |
