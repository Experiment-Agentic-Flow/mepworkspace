Feature: VisitHelpPage
	Check the information displayed on each tile/card on HELP page for each User role


@Ignore
@All
Scenario: Check text on Help page tiles for each User role
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Read the text from each Tile on Internal Help page
	Then Text is correct on all Help-page tiles for this User role

      Examples:
		| UserRole         | 
		| Internal         |
    | Manufacturer     | 
		| Contractor       |

