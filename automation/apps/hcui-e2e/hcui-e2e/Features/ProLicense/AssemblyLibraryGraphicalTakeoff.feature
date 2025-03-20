@Ignore
# This feature is under ignore tag due to a Bug (Jira ticket ID TBA) in the application

Feature: AssemblyLibraryGraphicalTakeoff

Search and takeoff assembly library items

Scenario: Add absolute item to assembly in graphical takeoff
	Given the estimator for <regionIndustry> has logged in  
	When the estimator adds absolute item to assembly in graphical takeoff
  Then the absolute item added to assembly in graphical takeoff displays correctly

  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Add custom library to assembly in graphical takeoff
	Given the estimator for <regionIndustry> has logged in  
	When the estimator adds custom library to assembly in graphical takeoff
  Then the custom library added to assembly in graphical takeoff displays correctly

  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Add favorite assembly in graphical takeoff
	Given the estimator for <regionIndustry> has logged in  
	When the estimator takes off favorite assembly in graphical takeoff
  Then the favorite assembly in graphical takeoff displays correctly

  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Add item to assembly in graphical takeoff
	Given the estimator for <regionIndustry> has logged in  
	When the estimator adds item to assembly in graphical takeoff
  Then the item added to the assembly in graphical takeoff displays correctly

  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Delete item in assembly in grahpical takeoff
	Given the estimator for <regionIndustry> has logged in  
	When the estimator deletes an item in assembly in graphical takeoff
  Then the item deleted from the assembly in graphical takeoff displays correctly

  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Grahpical Takeoff an assembly library 
	Given the estimator for <regionIndustry> has logged in 
	When the estimator does takeoff of an assembly in graphical takeoff
  Then the assembly in graphical takeoff displays correctly

  Examples:
		| regionIndustry |
		| USPro          |
