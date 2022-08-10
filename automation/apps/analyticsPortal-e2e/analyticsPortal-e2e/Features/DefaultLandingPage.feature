Feature: Default Landing Page test
	Test to login to Construction Analytics and check the default landing page is correct for each User role (AKA RegionIndustryId)

@mytag
 Scenario: Test the default landing page for each User role in CA
	Given the user '<UserRole>' has logged in
  When User lands on the default page
	Then Assert that default page is displayed

    Examples:
		| UserRole         | 
		| Internal         | 
		| Manufacturer     | 
		| Contractor       |
