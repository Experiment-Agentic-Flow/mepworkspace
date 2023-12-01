Feature: Projects
	Basic CRUD for projects

@projects
# There is a bug created for this.  Will remove comment once bug is fixed.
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

