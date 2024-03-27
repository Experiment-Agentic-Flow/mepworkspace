Feature: DeleteAnnotationFromPrimaryDrawingWindow

Delete annotation from Primary Drawing Window
And check the annotation is deleted

@Ignore
Scenario: Estimator deletes a Count annotation using shift in Primary Drawing Window
	 Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Count based Custom item in Graphical Takeoff
   When the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator deletes using shift the annotation
   Then the annotation is deleted from the Primary Window

    Examples:
		  | regionIndustry |
		  | USElec         |

@Ignore
Scenario: Estimator deletes a Length annotation using shift in Primary Drawing Window
	 Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   When the estimator takeoff a length based Trade Service
   And the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator deletes using shift the annotation
   Then the annotation is deleted from the Primary Window

    Examples:
		  | regionIndustry |
		  | USElec         |

@Ignore
Scenario: Estimator deletes using shift a Length and Count based Trimble Assembly in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Length and Count Assembly item in Graphical Takeoff
   When the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator deletes using shift the annotation
   Then the annotation is deleted from the Primary Window
  
      Examples:
        | regionIndustry |
        | USElec         |

@Ignore
Scenario: Estimator deletes a Count annotation from context menu in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   When the estimator takeoff a count based Trade Service
   And the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator deletes from context menu the annotation
   Then the annotation is deleted from the Primary Window

    Examples:
		  | regionIndustry |
		  | USElec         |

@Ignore
Scenario: Estimator deletes a Length annotation from context menu in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Length based Custom item in Graphical Takeoff
   When the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator deletes from context menu the annotation
   Then the annotation is deleted from the Primary Window

    Examples:
		  | regionIndustry |
		  | USElec         |

@Ignore
Scenario: Estimator deletes from context menu a Length and Count based Trimble Assembly in Primary Drawing Window
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Length and Count Assembly item in Graphical Takeoff
   When the estimator clicks on Separate Windows button
   And the estimator clicks on the tab with the Primary Application Window
   And the estimator deletes from context menu the annotation
   Then the annotation is deleted from the Primary Window
  
      Examples:
        | regionIndustry |
        | USElec         |

@Ignore
Scenario: Estimator cancels delete annotation from Primary Drawing Window
    Given the estimator for <regionIndustry> has logged in
    And the estimator creates a project, estimate and uploads a drawing
    When the estimator takeoff a count based Trade Service
    And the estimator clicks on Separate Windows button
    And the estimator clicks on the tab with the Primary Application Window
    And the estimator cancels delete the annotation
    Then the annotation is not deleted from the Primary Window
  
      Examples:
        | regionIndustry |
        | USElec         |
