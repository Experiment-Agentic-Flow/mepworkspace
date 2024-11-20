@Ignore
#This feature file is tagged with "ignore" due to the bugs HON-29772 and HON-29792.
Feature: TakeoffAndCommitInPrimaryDrawingWindow

Takeoff and commit item in Primary Drawing Window

Scenario: Estimator takeoff and commit a Count based Trade Service from context menu in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   When the estimator takeoff and commit a count based Trade Service from context menu in Primary Drawing Window
   And the estimator clicks on the tab with the Primary Application Window and combine windows
   Then the Audit Trail grid contains the Trade Service count item in Primary Application Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff and commit a Length based Trade Service from takeoff panel in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   When the estimator takeoff and commit a length based Trade Service from takeoff panel in Primary Application Window
   Then the annotation is also present in Primary Drawing Window
   And the Audit Trail grid contains the Trade Service length item in Primary Application Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff and commit a count only Assembly Item from takeoff panel in Primary Application Window
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff a Count only Assembly item from takeoff panel in Primary Application Window
	Then the annotation is also present in Primary Drawing Window
  And the Audit Trail grid contains the Trimble Assembly count only item in Primary Application Window

   Examples:
  | regionIndustry |
  | USElec         |

Scenario: Estimator takeoff and commit a length only Assembly Item from context menu in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff a Length only Assembly item from context menu in Primary Application Window
  And the estimator clicks on the tab with the Primary Application Window and combine windows
  Then the Audit Trail grid contains the Trimble Assembly length only item in Primary Application Window

   Examples:
   | regionIndustry |
   | USElec         |

Scenario: Estimator takeoff and commit a length and count Assembly Item from takeoff panel in Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff a Length and Count Assembly item from takeoff panel in Primary Application Window
  Then the annotation is also present in Primary Drawing Window
  And the Audit Trail grid contains the Trimble Assembly length and count item in Primary Application Window

     Examples:
   | regionIndustry |
   | USElec         |

Scenario: Estimator takeoff and commit a Count based Favorites from context menu in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   When the estimator takeoff and commit a Count based Trade Service item from Favorites context menu in Primary Drawing Window
   And the estimator clicks on the tab with the Primary Application Window and combine windows
   Then the Audit Trail grid contains the Favorite count item in Primary Application Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff and commit a Length based Favorites from takeoff panel in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   When the estimator takeoff and commit a Length based Trade Service item from Favorites takeoff panel in Primary Application Window
   Then the annotation is also present in Primary Drawing Window
   And the Audit Trail grid contains the Favorite length item in Primary Application Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff and commit a Count based Estimate Item from takeoff panel in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   When the estimator takeoff a count based estimate item from takeoff panel in Primary Application Window
	 Then the annotation is also present in Primary Drawing Window
   And the Audit Trail grid contains the count estimate item in Primary Application Window

     Examples:
		  | regionIndustry |
		  | USElec         |

#Commented this scenario due to this bug HON-26368

#Scenario: Estimator takeoff and commit a Length based Estimate Item from context menu in Primary Drawing Window
#   Given the estimator for <regionIndustry> has logged in
#   And the estimator creates a project, estimate and uploads a drawing
#   When the estimator takeoff a length based estimate item from context menu in Primary Drawing Window
#   And the estimator clicks on the tab with the Primary Application Window and combine windows
#   Then the Audit Trail grid contains the length estimate item in Primary Application Window
#
#     Examples:
#		  | regionIndustry |
#		  | USElec         |

Scenario: Estimator takeoff and commit a Count based Item Library from context menu in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a count based item
   And the estimator creates a project, estimate and uploads a drawing
   When the estimator takeoff and commit a Count based item library from context menu in Primary Drawing Window
   And the estimator clicks on the tab with the Primary Application Window and combine windows
   Then the Audit Trail grid contains the count item library in Primary Application Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff and commit a Length based Item Library from takeoff panel in Primary Application Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a length based item
   And the estimator creates a project, estimate and uploads a drawing
   When the estimator takeoff and commit a Length based item library from takeoff panel in Primary Application Window
   Then the annotation is also present in Primary Drawing Window
   And the Audit Trail grid contains the length item library in Primary Application Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff item from context menu in Primary Drawing Window and check updated quantity and annotation after changing drawing scale
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator takeoff and commit a length based Trade Service from context menu in Primary Drawing Window
   When the estimator changes the drawing scale in the Primary Drawing Window
   Then the annotation is updated in the Primary Drawing Window
   And the Audit Trail grid contains the updated length based Trade Service item in Primary Application Window

     Examples:
		  | regionIndustry |
		  | USElec         |
