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

@projects
Scenario: Delete Project
Given the <user> has logged in
	When the user deletes all projects
	Then all the projects are deleted

Examples:
      | user           |
      | ProjectOwner   |

@projects
Scenario: Edit Project
Given the <user> has logged in
When the user edits a project
Then the project is edited

Examples:
      | user           |
      | ProjectOwner   |

@projects
Scenario: Create Project and Validate Project List Page
Given the <user> has logged in
When the user creates a new project
Then the Project List page is Valid

Examples:
      | user           |
      | ProjectOwner   |
