Feature: LaborManualTakeoff

A short summary of the feature

Scenario: Non Graphical Labor 1 Electrical
Given the estimator for <regionIndustry> has logged in
When the estimator creates estimate with labor1 and electrical and does non graphical takeoff from Custom Item
Then the labor1 is displayed in takeoff popup and audit trail and summary and closeout final pricing


  Examples:
		| regionIndustry |
		| USElec         |
