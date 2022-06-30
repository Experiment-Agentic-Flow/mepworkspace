Feature: EditRentalEquipment
    Edit rental equipments tests

Scenario: Edit existing rental equipment
  Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the user adds values for an existing rental equipment
  When the user edits the quantity for existing rental equipment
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

Scenario: Edit by adding a new rental equipment
  Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the user adds values for an existing rental equipment
  When the user edits by adding a new rental equipment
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
