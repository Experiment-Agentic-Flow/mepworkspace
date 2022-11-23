Feature: Visit Each CA Page
	Navigation tests - visit each page in Construction Analytics for each User role (AKA RegionIndustryId)

Scenario: Visit each CA page : Manufacturer user
  Given the user '<UserRole>' has logged in
  When User lands on the default page
  And User navigates to Second page in CA
  And User navigates to Third page in CA
  And User navigates to Fourth page in CA
  And User navigates to Help page in CA
  Then Assert all expected pages are displayed

    Examples:
		| UserRole         | 
		| Manufacturer     |


  Scenario: Visit each CA page : Contractor user
  Given the user '<UserRole>' has logged in
  When User lands on the default page
  And User navigates to Second page in CA
  And User navigates to Third page in CA
  And User navigates to Help page in CA
  Then Assert all expected pages are displayed

    Examples:
		| UserRole       | 
		| Contractor     |


  Scenario: Visit each CA page : Internal user
  Given the user '<UserRole>' has logged in
  When User lands on the default page
  And User navigates to Second page in CA
  And User navigates to Help page in CA
  Then Assert all expected pages are displayed

    Examples:
		| UserRole     | 
		| Internal     |
