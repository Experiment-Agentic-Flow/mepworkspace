Feature: Default Landing Page
	Test to login to Construction Analytics and check the default landing page is correct for each User role (AKA RegionIndustryId)

 @Logintest
 Scenario: Login and verify landing page for each User role
  Given Start login process for '<UserRole>' from public Home page
  When User lands on the default page
	Then Assert that default page is displayed

    Examples:
		| UserRole         | 
		| Internal         | 
		| Manufacturer     | 
		| Contractor       |
