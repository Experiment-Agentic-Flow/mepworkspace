Feature: AddRentalEquipment
    Add rental equipments tests

Scenario: Add values for existing rental equipment
  Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  When the user adds values for existing rental equipment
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

Scenario: Add new rental equipment
  Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  When the user adds a new rental equipment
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
