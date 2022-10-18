@Projects
Feature: ProjectsFeature

Scenario: Create Project
	Given the user for <regionIndustry> has logged in
  When the user creates a project
  Then the project is created
 Examples:
		| regionIndustry |
		| DesktopUser    |
