Feature: Delete an item from the audit trail grid of Graphical Takeoff

Tests to verify Deleting an item from the audit trail grid of Graphical Takeoff

Scenario: Estimator deletes a Count based Assembly item
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count only Assembly item in Graphical Takeoff
    When the estimator selects the item in audit trail and click on delete icon in Graphical 
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Length based Assembly item
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length only Assembly item in Graphical Takeoff
    When the estimator selects the item in audit trail and click on delete icon in Graphical 
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

      Examples:
		  | regionIndustry |
		  | USElec         |

@p1 @willow
Scenario: Estimator deletes a Length and Count based Assembly item
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length and Count Assembly item in Graphical Takeoff
    When the estimator selects the item in audit trail and click on delete icon in Graphical 
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Count based Trade Service item
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count based Trade Service item in Graphical Takeoff
    When the estimator selects the item in audit trail and click on delete icon in Graphical 
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Length based Trade Service item
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length based Trade Service item in Graphical Takeoff
    When the estimator selects the item in audit trail and click on delete icon in Graphical 
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Count based Item Library item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count based Item Library item in Graphical Takeoff
    When the estimator selects the item in audit trail and click on delete icon in Graphical 
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Length based Item Library item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length based Item Library item in Graphical Takeoff
    When the estimator selects the item in audit trail and click on delete icon in Graphical 
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Count based Trade Service Favourite item
    Given  the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count based Trade Service item from Favorites in Graphical Takeoff
    When the estimator selects the item in audit trail and click on delete icon in Graphical
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

    Examples:   
    | regionIndustry |
    | USElec         | 

Scenario: Estimator deletes a Length based Trade Service Favourite item
    Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length based Trade Service item from Favorites in Graphical Takeoff
    When the estimator selects the item in audit trail and click on delete icon in Graphical 
    Then the item is deleted from audit trail
    And the Audit Trail Grid does not contain any item

    Examples: 
    | regionIndustry |
    | USElec         | 

Scenario: Estimator deletes a Count based Custom Item in Graphical Takeoff
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Count based Custom item in Graphical Takeoff
   When the estimator selects the item in audit trail and click on delete icon in Graphical 
   Then the item is deleted from audit trail
   And the Audit Trail Grid does not contain any item

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Length based Custom Item in Graphical Takeoff
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length based Custom item in Graphical Takeoff
  When the estimator selects the item in audit trail and click on delete icon in Graphical 
  Then the item is deleted from audit trail
  And the Audit Trail Grid does not contain any item

   Examples:
		  | regionIndustry |
		  | USElec         |
