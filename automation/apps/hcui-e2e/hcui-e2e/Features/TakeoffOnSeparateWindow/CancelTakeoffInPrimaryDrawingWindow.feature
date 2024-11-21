@Ignore
#This feature file is tagged with "ignore" due to the bugs HON-29772 and HON-29792.
Feature: CancelTakeoffInPrimaryDrawingWindow

Cancel takeoff of TS/Favorite/ItemLibrary/Assembly items in Primary Drawing/Primary Application windows

Scenario: Estimator takeoff and cancel a Count based Trade Service from context menu in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff and cancel a count based Trade Service from context menu in Primary Drawing Window
  Then the annotation is deleted from the Primary Drawing Window
  And the item is not added to the Drawing Legend
  And the takeoff item panel is closed
  And the item is not added to the Audit Trail in the Primary Application Window

      Examples:
		  | regionIndustry |
		  | USElec         |
  
Scenario: Estimator takeoff and cancel a Length based Trade Service from takeoff panel in Primary Application Window
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff and cancel a length based Trade Service from takeoff panel in Primary Application Window
  Then the annotation is deleted from the Primary Drawing Window
  And the item is not added to the Drawing Legend
  And the takeoff item panel is closed
  And the item is not added to the Audit Trail in the Primary Application Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff and cancel  a Count based Item Library from context menu in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff and cancel a Count based item library from context menu in Primary Drawing Window
  Then the annotation is deleted from the Primary Drawing Window
  And the item is not added to the Drawing Legend
  And the takeoff item panel is closed
  And the item is not added to the Audit Trail in the Primary Application Window

      Examples:
		  | regionIndustry |
		  | USElec         |
  
Scenario: Estimator takeoff and cancel a Length based Item Library from takeoff panel in Primary Application Window
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff and cancel a length based item library from takeoff panel in Primary Application Window
  Then the annotation is deleted from the Primary Drawing Window
  And the item is not added to the Drawing Legend
  And the takeoff item panel is closed
  And the item is not added to the Audit Trail in the Primary Application Window

     Examples:
		  | regionIndustry |
		  | USElec         |

  Scenario: Estimator takeoff and cancel a Count based Favorites from context menu in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff and cancel a Count based Trade Service item from Favorites context menu in Primary Drawing Window
  Then the annotation is deleted from the Primary Drawing Window
  And the item is not added to the Drawing Legend
  And the takeoff item panel is closed
  And the item is not added to the Audit Trail in the Primary Application Window

   Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff and cancel a Length based Favorites from takeoff panel in Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff and cancel a Length based Trade Service item from Favorites takeoff panel in Primary Application Window
  Then the annotation is deleted from the Primary Drawing Window
  And the item is not added to the Drawing Legend
  And the takeoff item panel is closed
  And the item is not added to the Audit Trail in the Primary Application Window

   Examples:
		  | regionIndustry |
		  | USElec         |

  Scenario: Estimator takeoff and cancel a count only Assembly Item from context menu in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff and cancel a count only Assembly Item from context menu in Primary Drawing Window
  Then the annotation is deleted from the Primary Drawing Window
  And the item is not added to the Drawing Legend
  And the takeoff item panel is closed
  And the item is not added to the Audit Trail in the Primary Application Window

  Examples:
		  | regionIndustry |
		  | USElec         |

  Scenario: Estimator takeoff and cancel a length only Assembly Item from takeoff panel in Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff and cancel a length only Assembly Item from takeoff panel in Primary Application Window
  Then the annotation is deleted from the Primary Drawing Window
  And the item is not added to the Drawing Legend
  And the takeoff item panel is closed
  And the item is not added to the Audit Trail in the Primary Application Window

  Examples:
		  | regionIndustry |
		  | USElec         |

  Scenario: Estimator takeoff and cancel a Count based Estimate Item from takeoff panel in Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff and cancel a Count based Estimate Item from takeoff panel in Primary Application Window
  Then the annotation is deleted from the Primary Drawing Window
  And the item is not added to the Drawing Legend
  And the takeoff item panel is closed
  And the item is not added to the Estimate Items grid
  And the item is not added to the Audit Trail in the Primary Application Window

  Examples:
		  | regionIndustry |
		  | USElec         |

  Scenario: Estimator takeoff and cancel a Length based Estimate Item from context menu in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff and cancel a Length based Estimate Item from context menu in Primary Drawing Window
  Then the annotation is deleted from the Primary Drawing Window
  And the item is not added to the Drawing Legend
  And the takeoff item panel is closed
  And the item is not added to the Estimate Items grid
  And the item is not added to the Audit Trail in the Primary Application Window

  Examples:
		  | regionIndustry |
		  | USElec         |

  Scenario: Estimator cancel takeoff of a Count based Trade Service from context menu in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator cancels takeoff of a count based Trade Service from context menu in Primary Drawing Window
  Then the item is not added to the Drawing Legend
  And the takeoff item panel is closed
  And the item is not added to the Audit Trail in the Primary Application Window
  
  Examples:
		  | regionIndustry |
		  | USElec         |

  Scenario: Estimator cancel takeoff of a Length based Trade Service from takeoff panel in Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator cancels takeoff of a Length based Trade Service from takeoff panel in Primary Application Window
  Then the item is not added to the Drawing Legend
  And the takeoff item panel is closed
  And the item is not added to the Audit Trail in the Primary Application Window
  
  Examples:
		  | regionIndustry |
		  | USElec         |
