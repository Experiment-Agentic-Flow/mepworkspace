Feature: Visit Each CA Page
	  The first step in each test validates the Default landing page after login is correct for that User role (AKA RegionIndustryId)
    The remaining steps are navigation tests - validating each page in the application for that User role


Scenario: Visit each CA page : Manufacturer user
  Given the user '<UserRole>' has logged in
  When User lands on the default page
  And User navigates to Second page in CA
  And User navigates to Third page in CA
  And User navigates to Help page in CA
  Then Assert all expected pages are displayed

    Examples:
		| UserRole            |
    | Manufacturer        |


Scenario: Visit each CA page : ManufacturerBasic user
  Given the user '<UserRole>' has logged in
  When User lands on the default page
  And User navigates to Second page in CA
  And User navigates to Third page in CA
  And User navigates to Help page in CA
  Then Assert all expected pages are displayed

    Examples:
		| UserRole            |
    | ManufacturerBasic   |


  Scenario: Visit each CA page : Contractor user
  Given the user '<UserRole>' has logged in
  When User lands on the default page
  And User navigates to Second page in CA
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
		| UserRole      | 
		| InternalUser  |
