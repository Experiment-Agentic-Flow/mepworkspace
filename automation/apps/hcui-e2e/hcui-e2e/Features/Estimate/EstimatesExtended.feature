Feature: EstimatesExtended

Feature: EstimatesExtendedFeature

@Ignore
Scenario: Verify estimates overview page
	Given the estimator for <regionIndustry> has logged in
	When the estimator created a project
	Then Estimates overview page displays the message to create estimates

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
Scenario: Verify estimates overview grid
	Given the estimator for <regionIndustry> has logged in
	When the estimator has created an estimate in a project
	Then Estimates overview grid displays the correct columns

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
Scenario: Validate estimate fields with blank value while creating an estimate
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project
	When the estimator clicks on Create Estimate button and clicks on Create button
	Then the correct validation error messages are shown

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
Scenario: Verify edit icon state without selecting an estimate
	Given the estimator for <regionIndustry> has logged in
	When the estimator created a project and created an estimate
	Then Edit icon is in disabled state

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
Scenario: Verify edit icon state after selecting an estimate
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and created an estimate
	When the estimator click on the estimate in the grid
	Then Edit icon is in enabled state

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
Scenario: Verify edit estimate dialog
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and created an estimate
	When the estimator click on the estimate in the grid and click on edit icon
	Then Edit estimate dialog is opened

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
Scenario: Validate estimate name field with blank value while editing an estimate
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and created an estimate
	When the estimator click on the estimate in the grid and click on edit icon
	And the estimator clears the estimate name and click on save button
	Then the correct validation error message is shown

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
Scenario: Verify delete icon state without selecting an estimate
	Given the estimator for <regionIndustry> has logged in
	When the estimator created a project and created an estimate
	Then Delete icon is in disabled state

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
Scenario: Verify delete icon state after selecting an estimate
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and created an estimate
	When the estimator click on the estimate in the grid
	Then Delete icon is in enabled state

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
