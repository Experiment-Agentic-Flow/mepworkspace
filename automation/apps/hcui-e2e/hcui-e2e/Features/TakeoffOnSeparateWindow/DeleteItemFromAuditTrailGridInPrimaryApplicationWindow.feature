@Ignore
#This feature file is tagged with "ignore" due to the bugs HON-29772 and HON-29792.
Feature: DeleteItemFromAuditTrailGridInPrimaryApplicationWindow

Delete item from audit trail grid in Primary Application Window
and check the annotation is deleted in Primary Drawing Window

Scenario: Estimator deletes a Count based Custom Item in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Count based Custom item in Graphical Takeoff
   When the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator selects the item in audit trail and click on delete icon
   Then the item is deleted from audit trail
   And the annotation is also deleted from Primary Drawing Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Length based Custom Item in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Length based Custom item in Graphical Takeoff
   When the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator selects the item in audit trail and click on delete icon
   Then the item is deleted from audit trail
   And the annotation is also deleted from Primary Drawing Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Count based Trade Service in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   When the estimator takeoff a count based Trade Service
   And the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator selects the item in audit trail and click on delete icon
   Then the item is deleted from audit trail
   And the annotation is also deleted from Primary Drawing Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Length based Trade Service in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   When the estimator takeoff a length based Trade Service
   And the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator selects the item in audit trail and click on delete icon
   Then the item is deleted from audit trail
   And the annotation is also deleted from Primary Drawing Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Count based Trimble Assembly in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Count only Assembly item in Graphical Takeoff
   When the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator selects the item in audit trail and click on delete icon
   Then the item is deleted from audit trail
   And the annotation is also deleted from Primary Drawing Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Length based Trimble Assembly in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Length only Assembly item in Graphical Takeoff
   When the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator selects the item in audit trail and click on delete icon
   Then the item is deleted from audit trail
   And the annotation is also deleted from Primary Drawing Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Length and Count based Trimble Assembly in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Length and Count Assembly item in Graphical Takeoff
   When the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator selects the item in audit trail and click on delete icon
   Then the item is deleted from audit trail
   And the annotation is also deleted from Primary Drawing Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Count based Item Library item in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Count based Item Library item in Graphical Takeoff
   When the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator selects the item in audit trail and click on delete icon
   Then the item is deleted from audit trail
   And the annotation is also deleted from Primary Drawing Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Length based Item Library item in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Length based Item Library item in Graphical Takeoff
   When the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator selects the item in audit trail and click on delete icon
   Then the item is deleted from audit trail
   And the annotation is also deleted from Primary Drawing Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Count based Trade Service Favourite item in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Count based Trade Service item from Favorites in Graphical Takeoff
   When the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator selects the item in audit trail and click on delete icon
   Then the item is deleted from audit trail
   And the annotation is also deleted from Primary Drawing Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Length based Trade Service Favourite item in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Length based Trade Service item from Favorites in Graphical Takeoff
   When the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator selects the item in audit trail and click on delete icon
   Then the item is deleted from audit trail
   And the annotation is also deleted from Primary Drawing Window

     Examples:
		  | regionIndustry |
		  | USElec         |
