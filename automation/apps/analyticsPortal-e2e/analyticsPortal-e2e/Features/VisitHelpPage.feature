Feature: VisitHelpPage
	Check the information displayed on each tile/card on HELP page for each User role

@Ignore
@All
Scenario: Verify Help page tiles for each User Role
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Count all tiles displayed on Help page
	Then All tiles for this User role are correct

      Examples:
		| UserRole         | 
		| Internal         | 
		| Manufacturer     | 
		| Contractor       |


@Ignore
@All
Scenario: Check text on Help page tiles - Internal
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Read the text from each Tile on Internal Help page
	Then Text is correct on all Help-page tiles for this User role

      Examples:
		| UserRole         | 
		| Internal         | 


@Ignore
@All
Scenario: Check text on Help page tiles - Manufacturer
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Read the text from each Tile on Manufacturer Help page
	Then Text is correct on all Help-page tiles for this User role

      Examples:
		| UserRole         | 
		| Manufacturer     |

