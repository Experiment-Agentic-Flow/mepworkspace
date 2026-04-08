Feature: DuplicateEstimate

Scenario: Duplicate Estimate Details
	Given the estimator for <regionIndustry> has logged in
	And the estimator click create estimate,enter valid data and click on create button
    And the estimator navigates to all estimates page
    When the estimator duplicates the estimate
    Then the details for the duplicated estimate are displayed in all estimates page
    And the details for the duplicated estimate are displayed in edit dialog

	Examples:
    | regionIndustry |
    | USElec         |

Scenario: Duplicate Estimate with Indirect Labor data
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to closeout indirect labor page
  And the estimator adds indirect labor
  And the estimator navigates to all estimates page
  When the estimator duplicates the estimate
  Then the data for Indirect Labor is displayed correctly in the duplicated estimate

  Examples:
    | regionIndustry |
    | USElec         |

Scenario: Duplicate Estimate with General Expenses data
  Given the estimator for <regionIndustry> has logged in
  And the estimator adds general expenses
  And the estimator navigates to all estimates page
  When the estimator duplicates the estimate
  Then the data for General Expenses is displayed correctly in the duplicated estimate

Examples:
    | regionIndustry |
    | USElec         |

Scenario: Duplicate Estimate with Rental Equipment data
  Given the estimator for <regionIndustry> has logged in
  And the estimator adds rental equipment
  And the estimator navigates to all estimates page
  When the estimator duplicates the estimate
  Then the data for Rental Equipment is displayed correctly in the duplicated estimate

Examples:
    | regionIndustry |
    | USElec         |

Scenario: Duplicate Estimate with Subcontractor data
  Given the estimator for <regionIndustry> has logged in
  And the estimator adds subcontractor group
  And the estimator navigates to all estimates page
  When the estimator duplicates the estimate
  Then the data for Subcontractors is displayed correctly in the duplicated estimate

Examples:
    | regionIndustry |
    | USElec         |

Scenario: Duplicate Estimate with Estimate WBS data
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator navigates to estimate level wbs and selects area category
  And the estimator adds new estimate level wbs tag in area category
  And the estimator navigates to all estimates page
  When the estimator duplicates the estimate
  And the estimator double click on the duplicated estimate in the grid
  And the estimator navigates to estimate level wbs and selects area category
  Then estimate level wbs tag should be added in the area category grid for the duplicated estimate

Examples:
    | regionIndustry |
    | USElec         |

Scenario: Duplicate Estimate with Company WBS data
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator navigates to all estimates page
  When the estimator duplicates the estimate
  And the estimator double click on the duplicated estimate in the grid
  And the estimator navigates to estimate level wbs and selects area category
  Then company level wbs tag should be added in the area category grid for the duplicated estimate

Examples:
    | regionIndustry |
    | USElec         |

Scenario: Duplicate Estimate with multiple drawings
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate with multiple drawings
  And the estimator navigates to all estimates page
  When the estimator duplicates the estimate
  Then the data for drawings is displayed correctly in the duplicated estimate

Examples:
    | regionIndustry |
    | USElec         |

Scenario: Duplicate Estimate with new style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  And the estimator adds a new style
  And the estimator navigates to all estimates page
  When the estimator duplicates the estimate
  Then the data for styles is displayed correctly in the duplicated estimate

  Examples:
    | regionIndustry |
    | USElec         |

Scenario: Duplicate Estimate with new layer
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate with drawing  
  And the estimator creates a new layer with default style
  And the estimator navigates to all estimates page
  When the estimator duplicates the estimate
  Then the data for layer is displayed correctly in the duplicated estimate

Examples:
    | regionIndustry |
    | USElec         |

@p1 @beethoven
Scenario: Duplicate Estimate with annotations and estimate line items in Graphical
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count based Item Library item in Graphical Takeoff
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff for Copy Estimate
  And the estimator takeoff a Length based Custom item in Graphical Takeoff for Copy Estimate
  And the estimator navigates to all estimates page
  When the estimator duplicates the estimate
  Then the data for annotations and estimate line items is displayed correctly in the duplicated estimate

Examples:
    | regionIndustry |
    | USElec         |

@p1 @beethoven
Scenario: Duplicate Estimate with estimate line items in Fullscreen
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count based Item Library item from Favorites in Full screen Takeoff
  #And the estimator takeoff a count based Trade Service item in Fullscreen Takeoff for Copy Estimate
  And the estimator takeoff a Length only Assembly item in Fullscreen Takeoff for Copy Estimate
  And the estimator navigates to all estimates page
  When the estimator duplicates the estimate
  Then the data for estimate line items is displayed correctly in the duplicated estimate

Examples:
    | regionIndustry |
    | USElec         |
