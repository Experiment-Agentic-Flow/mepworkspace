Feature: Projects
	Basic CRUD for projects

@projects
# There is a bug already created for this.  I will get with Kathi to list number here.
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

