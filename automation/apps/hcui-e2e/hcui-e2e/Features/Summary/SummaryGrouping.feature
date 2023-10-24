Feature: Summary Grouping
	

Scenario: Takeoff a count only Assembly item and apply Group By Drawing in a Fullscreen Estimate

	Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff a count based Assembly item in Fullscreen Takeoff
	When the estimator group by Drawing
  Then the summary grid is displayed with Drawing

	Examples:
		| regionIndustry |
    | USElec         |

Scenario: Takeoff count only Assembly items with multiple Drawings and No Drawing in a Graphical Estimate

	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff Count only Assembly items in Graphical Estimates
	When the estimator group by Drawing
  Then the summary grid is displayed with all the Drawings

	Examples:
		| regionIndustry |
    | USElec         |

 Scenario: Clear the applied Group By Drawing in a Fullscreen Estimate

	Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff a count based Assembly item in Fullscreen Takeoff
  When the estimator clear the applied group by Drawing
  Then the count only Assembly item is displayed in Summary grid 

	Examples:
		| regionIndustry |
    | USElec         |
