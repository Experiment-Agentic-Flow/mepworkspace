Feature: Delete an item from the audit trail grid of Fullscreen Takeoff

Tests to verify Deleting an item from the audit trail grid of Fullscreen Takeoff

Scenario: Estimator deletes a Count based Custom item
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a count based Custom item
  When the estimator selects the item in audit trail and click on delete icon
  Then the item is deleted from audit trail
  And the Audit Trail Grid does not contain any item

    Examples:
		| regionIndustry |
		| USElec         |

Scenario: Estimator deletes a Length based Custom item
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a length based Custom item
  When the estimator selects the item in audit trail and click on delete icon
  Then the item is deleted from audit trail
  And the Audit Trail Grid does not contain any item

    Examples:
		| regionIndustry |
		| USElec         |

Scenario: Estimator deletes a Count based Trade Service item
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a count based Trade Service item
  When the estimator selects the item in audit trail and click on delete icon
  Then the item is deleted from audit trail
  And the Audit Trail Grid does not contain any item

    Examples:
		| regionIndustry |
		| USElec         |

Scenario: Estimator deletes a Length based Trade Service item
    Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a length based Trade Service item
    When the estimator selects the item in audit trail and click on delete icon
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

    Examples:
    | regionIndustry |
    | USElec         |
