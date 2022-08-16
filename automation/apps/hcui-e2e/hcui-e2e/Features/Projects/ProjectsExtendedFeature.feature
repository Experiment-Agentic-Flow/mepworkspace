Feature: ProjectsExtendedFeature
	
@Ignore
Scenario: Verify projects overview grid
	Given the estimator for <regionIndustry> has logged in
	When the estimator navigates to projects page
  Then Project overview grid displays Name,StartDate,EndDate,ModifiedOn,ModifiedBy columns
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

@Ignore
Scenario: Verify projects overview grid tooltip
	Given the estimator for <regionIndustry> has logged in
	When the estimator hover over the cell value in projects overview grid
  Then Tooltip is shown 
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

@Ignore
Scenario: Validate project name field with blank value while creating project
	Given the estimator for <regionIndustry> has logged in
	When the estimator clicks on Create Project button and clicks on Create button
  Then Validation error message is shown as 'Name is required'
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

@Ignore
Scenario: Invite one estimator to projects while creating project
	Given the estimator for <regionIndustry> has logged in
	When the estimator clicks on Create Project button and enters project name
  And the estimator enters one email address in Invite others to the project field and press enter
  And the estimator clicks on create button
  Then the estimators gets access to the project and receive an invitation email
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

@Ignore
Scenario: Invite multiple estimators to projects while creating project
	Given the estimator for <regionIndustry> has logged in
	When the estimator clicks on Create Project button and enters project name
  And the estimator enters multiple email address in Invite others to the project field and press enter
  And the estimator clicks on create button
  Then the estimators gets access to the project and receive an invitation email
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

@Ignore
Scenario: Cancel Invite estimators to projects while creating project
	Given the estimator for <regionIndustry> has logged in
	When the estimator clicks on Create Project button and enters project name
  And the estimator enters email address in Invite others to the project field and press enter
  And the estimator clicks on cancel button
  Then Project is not created and the estimator don't receive an invitation email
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

@Ignore
Scenario: Invite estimators to projects while creating project with invalid email address
	Given the estimator for <regionIndustry> has logged in
	When the estimator clicks on Create Project button and enters project name
  And the estimator enters invalid email address in Invite others to the project field and press enter
  Then Validation error message is displayed as "One or more email addresses are invalid"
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

@Ignore
Scenario: Verify edit icon state without selecting a project
	Given the estimator for <regionIndustry> has logged in
	When the estimator navigates to projects page
  Then Edit icon is in disabled state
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

@Ignore
Scenario: Verify edit icon state after selecting a project
	Given the estimator for <regionIndustry> has logged in
	When the estimator navigates to projects page
  And the estimator selects a project
  Then Edit icon is in enabled state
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

@Ignore
Scenario: Verify edit project dialog
	Given the estimator for <regionIndustry> has logged in
	When the estimator navigates to projects page
  And the estimator selects a project
  And the estimator click on the edit icon
  Then Edit project dialog is opened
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

@Ignore
Scenario: Invite estimators to projects while editing project
	Given the estimator for <regionIndustry> has logged in
	When the estimator click on the project and click on edit icon
  And the estimator enters email address in Invite others to the project field and press enter
  And the estimator clicks on save button
  Then the estimators gets access to the project and receive an invitation email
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

@Ignore
Scenario: Cancel Invite estimators to projects while editing project
	Given the estimator for <regionIndustry> has logged in
	When the estimator click on the project and click on edit icon
  And the estimator enters email address in Invite others to the project field and press enter
  And the estimator clicks on cancel button
  Then Project is not edited and the estimator don't receive an invitation email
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

@Ignore
Scenario: Invite estimators to projects while editing project with invalid email address
	Given the estimator for <regionIndustry> has logged in
	When the estimator click on the project and click on edit icon
  And the estimator enters invalid email address in Invite others to the project field and press enter
  Then Validation error message is displayed as "One or more email addresses are invalid"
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

@Ignore
Scenario: Validate project name field with blank value while editing project
	Given the estimator for <regionIndustry> has logged in
	When the estimator click on the project and click on edit icon
  And the estimator clears the project name and click on save button
  Then Validation error message is shown as 'Name is required'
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

    @Ignore
Scenario: Verify delete icon state without selecting a project
	Given the estimator for <regionIndustry> has logged in
	When the estimator navigates to projects page
  Then Delete icon is in disabled state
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

@Ignore
Scenario: Verify delete icon state after selecting a project
	Given the estimator for <regionIndustry> has logged in
	When the estimator navigates to projects page
  And the estimator selects a project
  Then Delete icon is in enabled state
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
