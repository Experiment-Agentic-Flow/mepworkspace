Feature: Projects
	Basic CRUD for projects

@projects
Scenario: Create Project
Given the <user> has logged in
	When the user creates a project 
	Then the project is created 

Examples:
      | user           |
      | ProjectOwner   |
      #| ProjectOwner2  |

@projects
Scenario: Delete Project
Given the <user> has logged in
	When the user deletes all projects
	Then all the projects are deleted

Examples:
      | user           |
      | ProjectOwner   |
      #| ProjectOwner2  |

#@projects
#Scenario: Edit Project
#Given the <user> has logged in
#	When the user edits a project
#	Then the project is edited
#
#Examples:
#      | user           |
#      | ProjectOwner   |
#      | ProjectOwner2  |
#
