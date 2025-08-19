Feature: Delete an item from the audit trail grid of Fullscreen Takeoff

Tests to verify Deleting an item from the audit trail grid of Fullscreen Takeoff

Scenario: Estimator deletes a Count based Custom item
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a count based Custom item in Fullscreen Takeoff
  When the estimator selects the custom item in audit trail and click on delete icon
  Then the item is deleted from audit trail
  And the Audit Trail Grid does not contain any item

    Examples:
		| regionIndustry |
		| USElec         |

Scenario: Estimator deletes a Length based Custom item
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a length based Custom item in Fullscreen Takeoff
  When the estimator selects the custom item in audit trail and click on delete icon
  Then the item is deleted from audit trail
  And the Audit Trail Grid does not contain any item

    Examples:
		| regionIndustry |
		| USElec         |

Scenario: Estimator deletes a Count based Trade Service item
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a count based Trade Service item in Fullscreen Takeoff
  When the estimator selects the item in audit trail and click on delete icon
  Then the item is deleted from audit trail
  And the Audit Trail Grid does not contain any item

    Examples:
		| regionIndustry |
		| USElec         |

Scenario: Estimator deletes a Length based Trade Service item
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a length based Trade Service item in Fullscreen Takeoff
   When the estimator selects the item in audit trail and click on delete icon
   Then the item is deleted from audit trail
   And the Audit Trail Grid does not contain any item

      Examples:
      | regionIndustry |
      | USElec         |

Scenario: Delete a count based Trade Service Favourite from audit trail
    Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a count based Trade Service item from Favorites in Fullscreen Takeoff
    When the estimator selects the item in audit trail and click on delete icon
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

      Examples:
		  | regionIndustry |
		  | USElec         |


 Scenario: Delete a length based Trade Service Favourite from audit trail
    Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a length based Trade Service item from Favorites in Fullscreen Takeoff
    When the estimator selects the item in audit trail and click on delete icon
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

      Examples:
		  | regionIndustry |
		  | USElec         |

  Scenario: Estimator deletes a Count based Item Library item
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a count based Item Library item in Fullscreen Takeoff
    When the estimator selects the item in audit trail and click on delete icon
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

      Examples: 
		  | regionIndustry |
		  | USElec         |

  Scenario: Estimator deletes a Length based Item Library item
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a length based Item Library item in Fullscreen Takeoff
    When the estimator selects the item in audit trail and click on delete icon
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

      Examples: 
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Count based Assembly item
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count only Assembly item in Fullscreen Takeoff
    When the estimator selects the item in audit trail and click on delete icon
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Length based Assembly item
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length only Assembly item in Fullscreen Takeoff
    When the estimator selects the item in audit trail and click on delete icon
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Length and Count based Assembly item
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length and Count Assembly item in Fullscreen Takeoff
    When the estimator selects the item in audit trail and click on delete icon
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

      Examples:
		  | regionIndustry |
		  | USElec         |
