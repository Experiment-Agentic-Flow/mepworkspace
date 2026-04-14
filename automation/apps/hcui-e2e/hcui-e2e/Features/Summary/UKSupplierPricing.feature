Feature: UK SupplierPricing

This feature file is to test the UK Supplier Pricing in the Summary Grid
 
@p1 @willow
Scenario: Takeoff a Luckins Item, Get the Lowest Supplier Price, and Verify in the Summary
Given the estimator for <regionIndustry> has logged in
And the approved distributors for <regionIndustry> are listed under MySuppliers
And the estimator takeoff a Luckins item in Fullscreen Takeoff to get supplier pricing with Alternates OFF
When the estimator choose to get the item priced by a supplier
And the estimator selects the Approved Suppliers, get prices, chooses the lowest price, and applies the prices with Alternates OFF
Then the summary grid will be updated with the values provided by the UK supplier
 
Examples:
		| regionIndustry | 
    | SXUKElec       |
