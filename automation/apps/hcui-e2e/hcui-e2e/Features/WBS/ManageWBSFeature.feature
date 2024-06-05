@ignore
Feature: ManageWBSFeature

	Test to Add a new WBS tag and Delete the WBS tag

Scenario: Add a WBS tag 
	 Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and clicks the takeoff without drawings button
   And the estimator choose to create a Custom Item
   When the estimator adds a new WBS tag
   Then Tag should be added for the category in WBS selector combo
   And Tag should be added for the category in manage WBS slider
    
Examples:
		| regionIndustry |
		| USElec         |
	
Scenario: Delete All WBS tags
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
	And the estimator choose to create a Custom Item
  When the estimator deletes all the WBS tags
  Then All the Tags should be deleted from the WBS selector combo

Examples:
		| regionIndustry |
		| USElec         |

