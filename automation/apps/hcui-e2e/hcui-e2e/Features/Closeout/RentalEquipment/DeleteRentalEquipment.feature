Feature: DeleteRentalEquipment
    Delete rental equipment tests

Scenario: Delete existing rental equipment
  Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the user adds values for existing rental equipment
  When the user deletes a rental equipment
  Then the subtotal and total should be calculated correctly
  And the equipment initial cost and the total equipment cost should be calculated correctly
  And the project total should be calculated correctly

    Examples:
		| regionIndustry |
		#| CAElec         |
		#| CAMech         |
		#| CHElec         |
		#| CHMech         |
		#| UKElec         |
		#| UKMech         |
		| USElec         |
		#| USMech         |

Scenario: Delete newly added rental equipment
  Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the user adds a new rental equipment
  And the user adds values for a new rental equipment
  When the user deletes a rental equipment
  Then the subtotal and total should be calculated correctly
  And the equipment initial cost and the total equipment cost should be calculated correctly
  And the project total should be calculated correctly

    Examples:
		| regionIndustry |
		#| CAElec         |
		#| CAMech         |
		#| CHElec         |
		#| CHMech         |
		#| UKElec         |
		#| UKMech         |
		| USElec         |
		#| USMech         |
