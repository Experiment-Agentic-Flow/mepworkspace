Feature: EditRentalEquipment
    Edit rental equipment tests

@Ignore
Scenario: Edit existing rental equipment
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds values for an existing rental equipment
  When the estimator edits the quantity for existing rental equipment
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

@Ignore
Scenario: Edit by adding a new rental equipment
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds values for an existing rental equipment
  When the estimator edits by adding a new rental equipment
  And the estimator adds values for a new rental equipment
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
