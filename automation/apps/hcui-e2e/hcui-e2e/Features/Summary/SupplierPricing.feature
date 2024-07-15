@ignore

# The following tests are run using newly created accounts.
# For credentials, please refer to the 'SupplierXchange' tab in the Google sheet 'Automation_UserAccounts_Structure' 
# (user account: nasupplierpricing@trimbleautomation.com in the dev environment).

Feature: SupplierPricing

This feature file is to test the Supplier Pricing feature in the Summary Grid

Scenario: Takeoff a Trade Service Item, Get the Lowest Supplier Price, and Verify in the Summary       
Given the estimator for <regionIndustry> has logged in
And the approved distributors are listed under MySuppliers
And the estimator takes off a count based Trade Service item in Fullscreen Takeoff to get supplier pricing with Alternates OFF
When the estimator choose to get the item priced by a supplier
And the estimator selects the Approved Suppliers, get prices, chooses the lowest price, and applies the prices with Alternates OFF
Then the summary grid will be updated with the values provided by the supplier pricing
 
Examples:
		| regionIndustry |
		| USElec         |


 Scenario: Takeoff a Trade Service Item, Get the Lowest Supplier Price, and Verify in the Summary with Alernates ON     
Given the estimator for <regionIndustry> has logged in
And the approved distributors are listed under MySuppliers
And the estimator takes off a count based Trade Service item in Fullscreen Takeoff to get supplier pricing
When the estimator choose to get the item priced by a supplier
And the estimator selects the Approved Suppliers, get prices, chooses the lowest price, and applies the prices
Then the summary grid will be updated with the values provided by the supplier pricing
 
Examples:
		| regionIndustry |
		| USElec         |
