Feature: DeleteMultipleItems

Scenario: Verify delete multiple items in audit trail
	Given the estimator for <regionIndustry> has logged in
	And The estimator creates an estimate with items
	When The estimator selects and delete multiple items in the audit trail
	Then The selected items should be deleted

   Examples:
		| regionIndustry |
		| USElec         |

@p1 @quantum
Scenario: Verify delete multiple items from graphical takeoff audit trail
	Given the estimator for <regionIndustry> has logged in
	And the estimator creates a graphical estimate with items in multiple page drawings
	When The estimator selects and delete multiple items from graphical takeoff in the audit trail
	Then The selected items should be deleted

   Examples:
		| regionIndustry |
		| USPro         |
