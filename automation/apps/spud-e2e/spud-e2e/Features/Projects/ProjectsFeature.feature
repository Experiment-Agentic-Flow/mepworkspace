@Projects
Feature: ProjectsFeature

Scenario: Create Project
	Given the user for <regionIndustry> has logged in
  When the user creates a project
  Then the project is created
 Examples:
		| regionIndustry |
		| DesktopUser    |

Scenario: Edit Project
	Given the user for <regionIndustry> has logged in
  When the user edits a project
  Then the project is updated
 Examples:
		| regionIndustry |
		| DesktopUser    |

Scenario: Select Project Single Click
	Given the user for <regionIndustry> has logged in
  When the user selects a project with single click
  Then the project information is stored in state
 Examples:
		| regionIndustry |
		| DesktopUser    |

Scenario: Select Project Double Click
	Given the user for <regionIndustry> has logged in
  When the user selects a project with double click
  Then the project information is stored in state
 Examples:
		| regionIndustry |
		| DesktopUser    |
