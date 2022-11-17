Feature: Visit Each CA Page
	To visit each page in Construction Analytics for Manufacturer role (AKA RegionIndustryId)

 #@All
Scenario: Visit each CA page : Manufacturer user
  Given the user '<UserRole>' has logged in
  When User lands on the default page
	Then Assert that default page is displayed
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


 #@All
  Scenario: Visit each CA page : Contractor user
  Given the user '<UserRole>' has logged in
  When User navigates to Second page in CA
	Then Assert that correct page is displayed
  When User navigates to Third page in CA
	Then Assert that correct page is displayed
  When User navigates to Help page in CA
	Then Assert that correct page is displayed

    Examples:
		| UserRole       | 
		| Contractor     |


 #@All
  Scenario: Visit each CA page : Internal user
  Given the user '<UserRole>' has logged in
  When User navigates to Second page in CA
	Then Assert that correct page is displayed
  When User navigates to Help page in CA
	Then Assert that correct page is displayed

    Examples:
		| UserRole     | 
		| Internal     |
