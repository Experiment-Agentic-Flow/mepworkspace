Feature: EstimateFeature

Scenario: Create Estimate
  Given the user for <regionIndustry> has logged in
	And Estimator created a project
	When Estimator click create estimate,enter valid data and click on create button
	Then Estimate is created and takeoff options page is shown
  And Estimate details are displayed in estimates overview page grid

  Examples:
		| regionIndustry |
		| CAElec         |
    | CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

Scenario: Cancel Create Estimate
  Given the user for <regionIndustry> has logged in
	And Estimator created a project
	When Estimator click create estimate,enter valid data and click on cancel button
	Then Estimate is not created and remains in estimates overview page

  Examples:
		| regionIndustry |
		| CAElec         |
    | CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

Scenario: Open Estimate
  Given the user for <regionIndustry> has logged in
  And Estimator created a project and created an estimate
  When Estimator double click on the estimate in the grid
  Then Estimate is opened and audit trail page grid is displayed

  Examples:
		| regionIndustry |
		| CAElec         |
    | CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

Scenario: Edit Estimate
  Given the user for <regionIndustry> has logged in
  And Estimator created a project and created an estimate
  When Estimator click on the estimate in the grid and click on edit icon
  Then Update data in the fields and click on save button
  And Updated estimate details are displayed in estimate overview page grid

  Examples:
		| regionIndustry |
		| CAElec         |
    | CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

Scenario: Cancel Edit Estimate
  Given the user for <regionIndustry> has logged in
  And Estimator created a project and created an estimate
  When Estimator click on the estimate in the grid and click on edit icon
  And Update data in the fields and click on cancel button
  Then Updated estimate details are not displayed in estimate overview page grid

  Examples:
		| regionIndustry |
		| CAElec         |
    | CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

Scenario: Delete Estimate
  Given the user for <regionIndustry> has logged in
  And Estimator created a project and created an estimate
  When Estimator click on the estimate in the grid and click on delete icon
  And Click Yes,Delete button in the prompt
  Then Estimate is deleted and estimate details are not displayed in estimate overview page grid

  Examples:
		| regionIndustry |
		| CAElec         |
    | CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

Scenario: Cancel Delete Estimate
  Given the user for <regionIndustry> has logged in
  And Estimator created a project and created an estimate
  When Estimator click on the estimate in the grid and click on delete icon
  And Click Cancel,Delete button in the prompt
  Then Estimate is not deleted and estimate details are displayed in estimate overview page grid

  Examples:
		| regionIndustry |
		| CAElec         |
    | CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |
