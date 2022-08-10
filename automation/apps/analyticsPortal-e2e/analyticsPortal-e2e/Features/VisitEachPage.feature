@Portal
Feature: Visit Each Page - for each User role
	To visit each page in Construction Analytics for Manufacturer role (AKA RegionIndustryId)

Scenario: Visit each page in Construction Analytics for Manufacturer user
	Given the user 'Manufacturer' completed logging in to CA
  When User navigates to Second page in CA
	Then Assert that correct page is displayed
  And User navigates to Third page in CA
	Then Assert that correct page is displayed
  And User navigates to Fourth page in CA
	Then Assert that correct page is displayed
  And User navigates to Help page in CA
	Then Assert that correct page is displayed

      Examples:
		| UserRole         | 
		| Manufacturer     |


  Scenario: Visit each page in Construction Analytics for Contractor user
	Given the user 'Contractor' completed logging in to CA
  When User navigates to Second page in CA
	Then Assert that correct page is displayed
  #And User navigates to Third page in CA
	#Then Assert that correct page is displayed
  And User navigates to Help page in CA
	Then Assert that correct page is displayed

      Examples:
		| UserRole       | 
		| Contractor     |
