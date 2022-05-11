Feature: ProjectsExtendedFeature
	
@Ignore
Scenario: Verify projects overview grid
	Given the user for <regionIndustry> has logged in
	When the user navigates to projects page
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
	Given the user for <regionIndustry> has logged in
	When the user hover over the cell value in projects overview grid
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
	Given the user for <regionIndustry> has logged in
	When the user clicks on Create Project button and clicks on Create button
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
Scenario: Invite one user to projects while creating project
	Given the user for <regionIndustry> has logged in
	When the user clicks on Create Project button and enters project name
  And the user enters one email address in Invite others to the project field and press enter
  And the user clicks on create button
  Then Users gets access to the project and receive an invitation email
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
Scenario: Invite multiple users to projects while creating project
	Given the user for <regionIndustry> has logged in
	When the user clicks on Create Project button and enters project name
  And the user enters multiple email address in Invite others to the project field and press enter
  And the user clicks on create button
  Then Users gets access to the project and receive an invitation email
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
Scenario: Cancel Invite users to projects while creating project
	Given the user for <regionIndustry> has logged in
	When the user clicks on Create Project button and enters project name
  And the user enters email address in Invite others to the project field and press enter
  And the user clicks on cancel button
  Then Project is not created and users don't receive an invitation email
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
Scenario: Invite users to projects while creating project with invalid email address
	Given the user for <regionIndustry> has logged in
	When the user clicks on Create Project button and enters project name
  And the user enters invalid email address in Invite others to the project field and press enter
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
	Given the user for <regionIndustry> has logged in
	When the user navigates to projects page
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
	Given the user for <regionIndustry> has logged in
	When the user navigates to projects page
  And the user selects a project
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
	Given the user for <regionIndustry> has logged in
	When the user navigates to projects page
  And the user selects a project
  And the user click on the edit icon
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
Scenario: Invite users to projects while editing project
	Given the user for <regionIndustry> has logged in
	When the user click on the project and click on edit icon
  And the user enters email address in Invite others to the project field and press enter
  And the user clicks on save button
  Then Users gets access to the project and receive an invitation email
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
Scenario: Cancel Invite users to projects while editing project
	Given the user for <regionIndustry> has logged in
	When the user click on the project and click on edit icon
  And the user enters email address in Invite others to the project field and press enter
  And the user clicks on cancel button
  Then Project is not edited and users don't receive an invitation email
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
Scenario: Invite users to projects while editing project with invalid email address
	Given the user for <regionIndustry> has logged in
	When the user click on the project and click on edit icon
  And the user enters invalid email address in Invite others to the project field and press enter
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
	Given the user for <regionIndustry> has logged in
	When the user click on the project and click on edit icon
  And the user clears the project name and click on save button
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
	Given the user for <regionIndustry> has logged in
	When the user navigates to projects page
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
	Given the user for <regionIndustry> has logged in
	When the user navigates to projects page
  And the user selects a project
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
