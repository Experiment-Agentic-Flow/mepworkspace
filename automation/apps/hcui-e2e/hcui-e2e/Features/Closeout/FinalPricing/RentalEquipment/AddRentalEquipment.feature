Feature: AddRentalEquipment
	Add Rental Equipments Final Pricing

@Ignore
Scenario: Ensure rental equipment subtotal and total are correct in final pricing after adding new RE data
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds values for existing rental equipment
  When the estimator navigates to closeout final pricing page
  Then the subtotal and total should be calculated correctly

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
Scenario: Ensure rental equipment subtotal and total are correct in final pricing with changes in adjustment
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds values for existing rental equipment
  And the estimator navigates to closeout final pricing page
  When the estimator adds adjustment
  Then the subtotal and total should be calculated correctly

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
Scenario: Ensure rental equipment subtotal and total are correct in final pricing when tax, overhead and markup are added
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds values for existing rental equipment
  And the estimator adds tax, overhead, markup
  When the estimator navigates to closeout final pricing page
  Then the subtotal and total should be calculated correctly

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
Scenario: Ensure the view link works fine
	Given the estimator for <regionIndustry> has logged in 
	And the estimator has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the estimator adds values for existing rental equipment
  And the estimator navigates to closeout final pricing page
	When the estimator clicks the view link
	Then rental equipment page is displayed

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


