@Ignore
# This feature is under ignore tag due to a Bug (Jira ticket ID TBA) in the application

Feature: AssemblyLibraryManualTakeoff

Search and takeoff assembly library items

Scenario: Add absolute item to assembly in manual takeoff
	Given the estimator for <regionIndustry> has logged in  
	When the estimator adds absolute item to assembly in manual takeoff
  Then the absolute item added to assembly in manual takeoff displays correctly

  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Add custom library to assembly in manual takeoff
	Given the estimator for <regionIndustry> has logged in  
	When the estimator adds custom library to assembly in manual takeoff
  Then the custom library added to assembly in manual takeoff displays correctly

  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Add favorite assembly in manual takeoff
	Given the estimator for <regionIndustry> has logged in  
	When the estimator takes off favorite assembly
  Then the favorite assembly displays correctly

  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Add item to assembly in manual takeoff
	Given the estimator for <regionIndustry> has logged in  
	When the estimator adds item to assembly
  Then the item added to the assembly displays correctly

  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Delete item in assembly in manual takeoff
	Given the estimator for <regionIndustry> has logged in  
	When the estimator deletes an item in assembly
  Then the item deleted from the assembly displays correctly

  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Takeoff an assembly library 
	Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to Assembly Library and creates a new assembly library
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
	When the estimator searches and takeoff an assembly library
  Then the assembly library is displayed in the audit trail

  Examples:
		| regionIndustry |
		| USPro          |
