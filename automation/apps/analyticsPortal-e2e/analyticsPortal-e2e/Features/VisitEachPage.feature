Feature: Visit Each Page - for each User role
	To visit each page in Construction Analytics for Manufacturer role (AKA RegionIndustryId)

 @All
  Scenario: Visit each page in Construction Analytics for Manufacturer user
  Given the user 'Manufacturer' has logged in
  When User navigates to Second page in CA
	Then Assert that correct page is displayed
  When User navigates to Third page in CA
	Then Assert that correct page is displayed
  When User navigates to Fourth page in CA
	Then Assert that correct page is displayed
  When User navigates to Help page in CA
	Then Assert that correct page is displayed

      Examples:
		| UserRole         | 
		| Manufacturer     |


 @All
  Scenario: Visit each page in Construction Analytics for Contractor user
  Given the user 'Contractor' has logged in
  When User navigates to Second page in CA
	Then Assert that correct page is displayed
  When User navigates to Third page in CA
	Then Assert that correct page is displayed
  When User navigates to Help page in CA
	Then Assert that correct page is displayed

      Examples:
		| UserRole       | 
		| Contractor     |


 @All
  Scenario: Visit each page in Construction Analytics for Internal user
  Given the user 'Internal' has logged in
  When User navigates to Second page in CA
	Then Assert that correct page is displayed
  When User navigates to Help page in CA
	Then Assert that correct page is displayed

      Examples:
		| UserRole       | 
		| Internal     |
