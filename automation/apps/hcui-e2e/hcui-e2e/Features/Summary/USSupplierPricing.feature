Feature: USSupplierPricing

This feature file is to test the US Supplier Pricing  in the Summary Grid

@p1 @willow
Scenario: Takeoff a Trade Service Item, Get the Lowest Supplier Price, and Verify in the Summary       
Given the estimator for <regionIndustry> has logged in
And the approved distributors for <regionIndustry> are listed under MySuppliers
And the estimator takeoff a count based Trade Service item in Fullscreen Takeoff to get supplier pricing with Alternates OFF
When the estimator choose to get the item priced by a supplier
And the estimator selects the Approved Suppliers, get prices, chooses the lowest price, and applies the prices with Alternates OFF
Then the summary grid will be updated with the values provided by the supplier
 
Examples:
		| regionIndustry | 
		| SXUSElec       |


@p1 @willow
Scenario: Takeoff a Trade Service Item, Choose the Alternate Item Price, and Verify in the Summary with Alternates ON     
Given the estimator for <regionIndustry> has logged in
And the approved distributors for <regionIndustry> are listed under MySuppliers
And the estimator takeoff a count based Trade Service item in Fullscreen Takeoff to get supplier pricing
When the estimator choose to get the item priced by a supplier
And the estimator selects the Approved Suppliers, get prices, chooses the alternate price, and applies the prices
Then the summary grid will be updated with the alternate item and prices
 
Examples:
		| regionIndustry |
		| SXUSElec       |
