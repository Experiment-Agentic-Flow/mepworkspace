 Feature: Summary Grouping
	
 Scenario: Takeoff a count only Assembly item and apply Group By Drawing in a Fullscreen Estimate
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff a count based Assembly item in Fullscreen Takeoff
  When the estimator group by Drawing
  Then the summary grid grouping is displayed with No Drawing

  Examples:
  | regionIndustry |
  | USElec         |

  @Ignore
  # This test will fail until HON-23999 is fixed

 Scenario: Takeoff count only Assembly items with multiple Drawings and No Drawing in a Graphical Estimate
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff Count only Assembly items in Graphical Estimates
  When the estimator group by Drawing
  Then the summary grid grouping is displayed with all the Drawings

  Examples:
  | regionIndustry |
  | USElec         |

    @Ignore
#This test has been ignored due to a bug HON-30102

 Scenario: Clear the applied Group By Drawing in a Graphical Estimate
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff Count only Assembly items in Graphical Estimates
  When the estimator clear the applied group by Drawing
  Then the summary grid is displayed with no grouping header

	Examples:
		| regionIndustry |
    | USElec         |

  Scenario: Takeoff Trade Service items and apply Group By Supplier in a Fullscreen Estimate
	Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff multiple Trade Service item in Fullscreen Takeoff
  And enters supplier name
  When the estimator group by Supplier
  Then the summary grid grouping is displayed with Supplier

	Examples:
		| regionIndustry |
    | USElec         |

  Scenario: Takeoff Trade Service items and apply Group By Supplier in a Graphical Estimate
	Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff multiple Trade Service item in Graphical Takeoff
  And enters supplier name
	When the estimator group by Supplier
  Then the summary grid grouping is displayed with Supplier for graphical

	Examples:
		| regionIndustry |
    | USElec         |

  Scenario: Clear the applied Group By Supplier in a Fullscreen Estimate
	Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff multiple Trade Service item in Fullscreen Takeoff
  When the estimator clear the applied group by Supplier
  Then the summary grid is displayed with no Supplier grouping header

  	Examples:
		| regionIndustry |
    | USElec         |

  Scenario: Takeoff a count only Assembly item and apply Group By Supplier in a Fullscreen Estimate
	Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff a count based Assembly item in Fullscreen Takeoff
  And enters supplier name
	When the estimator group by Supplier
  Then the summary grid is displayed with Supplier for Assembly

  Examples:
  | regionIndustry |
  | USElec         |

   @Ignore
 Scenario: Takeoff custom items and apply Group By WBS in a Fullscreen Estimate
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff custom items in Fullscreen Estimate
  When the estimator group by WBS
  Then the summary grid grouping is displayed with WBS

  Examples:
  | regionIndustry |
  | USElec         |

   @Ignore
Scenario: Takeoff custom items and apply Group By WBS in a Graphical Estimate
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff custom items in Graphical Estimate
  When the estimator group by WBS
  Then the summary grid grouping is displayed with WBS

  Examples:
  | regionIndustry |
  | USElec         |

   @Ignore
Scenario: Clear the applied Group By WBS in a Graphical Estimate
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff custom items in Graphical Estimate
  When the estimator clear the applied group by WBS
  Then the summary grid is displayed with no WBS grouping header

  Examples:
  | regionIndustry |
  | USElec         |

   @Ignore
#This test has been ignored due to a bug HON-30102

  Scenario: Takeoff count only Assembly items and apply Group By Manufacturer in a Graphical Estimate
	Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff Count only Assembly items in Graphical Estimates
  When the estimator group by Manufacturer
  Then the summary grid grouping is displayed with Manufacturer for Graphical

	Examples:
		| regionIndustry |
    | USElec         |

  Scenario: Takeoff a count only Assembly item and apply Group By Manufacturer in a Fullscreen Estimate
	Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff a count based Assembly item in Fullscreen Takeoff
  When the estimator group by Manufacturer
  Then the summary grid grouping is displayed with Manufacturer

	Examples:
		| regionIndustry |
    | USElec         |

     @Ignore
#This test has been ignored due to a bug HON-30102

  Scenario: Clear the applied Group By Manufacturer in a Graphical Estimate
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff Count only Assembly items in Graphical Estimates
  When the estimator clear the applied group by Manufacturer
  Then the summary grid is displayed with no Manufacturer grouping header

	Examples:
		| regionIndustry |
    | USElec         |

Scenario: Takeoff a count Assembly item and apply Group By Item Type in a Fullscreen Estimate
Given the estimator for <regionIndustry> has logged in
And the estimator navigate to summary page after takeoff a count based Assembly item in Fullscreen Takeoff
When  the estimator group by Item Type
Then the summary grid grouping is displayed with Item Type 

Examples:
		| regionIndustry |
    | USElec         |

     @Ignore
#This test has been ignored due to a bug HON-30102

Scenario: Takeoff a count Assembly item and apply Group By Item Type in a Graphical Estimate
Given the estimator for <regionIndustry> has logged in
And the estimator navigate to summary page after takeoff Count only Assembly items in Graphical Estimates
When the estimator group by Item Type
Then the summary grid grouping is displayed with Item Type for Graphical

Examples:
		| regionIndustry |
    | USElec         |

     @Ignore
#This test has been ignored due to a bug HON-30102

Scenario: Clear the appiled Group By Item Type in a Graphical Estimate
Given the estimator for <regionIndustry> has logged in
And the estimator navigate to summary page after takeoff Count only Assembly items in Graphical Estimates
When the estimator clear the appiled group by Item Type
Then the summary grid is displayed with no Item Type grouping header

Examples:
		| regionIndustry |
    | USElec         |


  Scenario: Takeoff Trade Service items and apply Group By Material in a Fullscreen Estimate
	Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff two Trade Service item in Fullscreen Takeoff
  When the estimator group by Material
  Then the summary grid grouping is displayed with Material

	Examples:
		| regionIndustry |
    | USElec         |


  Scenario: Takeoff Trade Service items and apply Group By Material in a Graphical Estimate
	Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff two Trade Service item in Graphical Takeoff
  When the estimator group by Material
  Then the summary grid grouping is displayed with Material for Graphical

	Examples:
		| regionIndustry |
    | USElec         |


  Scenario: Clear the applied Group By Material in a Fullscreen Estimate
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigate to summary page after takeoff two Trade Service item in Fullscreen Takeoff
  When the estimator clear the applied group by Material
  Then the summary grid is displayed with no Material grouping header for Fullscreen

	Examples:
		| regionIndustry |
    | USElec         |
