@Ignore
# This feature is under ignore tag due to a Bug (Jira ticket ID TBA) in the application

Feature: LaborManualTakeoff

A short summary of the feature

Scenario: Non Graphical Labor 1 Electrical
Given the estimator for <regionIndustry> has logged in
When the estimator creates estimate with labor one and electrical and does non graphical takeoff from Custom Item
Then the labor one is displayed in takeoff popup and audit trail and summary and closeout final pricing


  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Non Graphical Labor 2 Electrical
Given the estimator for <regionIndustry> has logged in
When the estimator creates estimate with labor two and electrical and does non graphical takeoff from Custom Item
Then the labor two is displayed in takeoff popup and audit trail and summary and closeout final pricing


  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Non Graphical Labor 3 Electrical
Given the estimator for <regionIndustry> has logged in
When the estimator creates estimate with labor three and electrical and does non graphical takeoff from Custom Item
Then the labor three is displayed in takeoff popup and audit trail and summary and closeout final pricing


  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Non Graphical NECANormal Electrical
Given the estimator for <regionIndustry> has logged in
When the estimator creates estimate with neca normal and electrical and does non graphical takeoff from Custom Item
Then the neca normal is displayed in takeoff popup and audit trail and summary and closeout final pricing


  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Non Graphical NECADifficult Electrical
Given the estimator for <regionIndustry> has logged in
When the estimator creates estimate with neca difficult and electrical and does non graphical takeoff from Custom Item
Then the neca difficult is displayed in takeoff popup and audit trail and summary and closeout final pricing


  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Non Graphical NECAVeryDifficult Electrical
Given the estimator for <regionIndustry> has logged in
When the estimator creates estimate with neca very difficult and electrical and does non graphical takeoff from Custom Item
Then the neca very difficult is displayed in takeoff popup and audit trail and summary and closeout final pricing


  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Non Graphical Labor 1 Mechanical
Given the estimator for <regionIndustry> has logged in
When the estimator creates estimate with labor one and mechanical and does non graphical takeoff from Custom Item
Then the labor one is displayed in takeoff popup and audit trail and summary and closeout final pricing


  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Non Graphical Labor 2 Mechanical
Given the estimator for <regionIndustry> has logged in
When the estimator creates estimate with labor two and mechanical and does non graphical takeoff from Custom Item
Then the labor two is displayed in takeoff popup and audit trail and summary and closeout final pricing


  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Non Graphical Labor 3 Mechanical
Given the estimator for <regionIndustry> has logged in
When the estimator creates estimate with labor three and mechanical and does non graphical takeoff from Custom Item
Then the labor three is displayed in takeoff popup and audit trail and summary and closeout final pricing


  Examples:
		| regionIndustry |
		| USPro          |
