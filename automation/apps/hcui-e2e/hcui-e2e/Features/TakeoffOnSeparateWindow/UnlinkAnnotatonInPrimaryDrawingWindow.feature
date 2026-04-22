Feature: UnlinkAnnotatonInPrimaryDrawingWindow

Unlink an annotation from Primary Drawing Window

Scenario: Unlink a count only Assembly Item from Primary Application Window
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator unlink the annotation in the split-window-takeoff window
	Then the count based item is unlinked from the annotation in the Primary Drawing Window and Primary Application Window

   Examples:
  | regionIndustry |
  | USElec         |

Scenario: Unlink a length only Assembly Item from Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length only Assembly item in Graphical Takeoff
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator unlink the annotation in the split-window-takeoff window
  Then the length based item is unlinked from the annotation in the Primary Drawing Window and Primary Application Window

   Examples:
   | regionIndustry |
   | USElec         |

Scenario: Unlink a length and count Assembly Item from Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length and Count Assembly item in Graphical Takeoff
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator unlink the annotation in the split-window-takeoff window
  Then the length and count based item is unlinked from the annotation in the Primary Drawing Window and Primary Application Window
  
  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Unlink a length based Trade Service Item from Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length based Trade Service item in Graphical Takeoff
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator unlink the annotation in the split-window-takeoff window
  Then the length based item is unlinked from the annotation in the Primary Drawing Window and Primary Application Window
  
  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Unlink a count based Trade Service Item from Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count based Trade Service item in Graphical Takeoff
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator unlink the annotation in the split-window-takeoff window
  Then the count based item is unlinked from the annotation in the Primary Drawing Window and Primary Application Window

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Unlink a count based Item Library from Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count based Item Library item in Graphical Takeoff
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator unlink the annotation in the split-window-takeoff window
  Then the count based item is unlinked from the annotation in the Primary Drawing Window and Primary Application Window

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Unlink a length based Item Library from Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length based Item Library item in Graphical Takeoff
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator unlink the annotation in the split-window-takeoff window
  Then the length based item is unlinked from the annotation in the Primary Drawing Window and Primary Application Window

  Examples:
  | regionIndustry |
  | USElec         |

@p1 @beethoven
Scenario: Unlink a Length based Estimate Item from Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length based Custom item in Graphical Takeoff
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator unlink the annotation in the split-window-takeoff window
  Then the length based item is unlinked from the annotation in the Primary Drawing Window and Primary Application Window

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Unlink a Count based Estimate Item from Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count based Custom item in Graphical Takeoff
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator unlink the annotation in the split-window-takeoff window
  Then the count based item is unlinked from the annotation in the Primary Drawing Window and Primary Application Window

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Unlink a Count based Favorite Item from Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count based Trade Service item from Favorites in Graphical Takeoff
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator unlink the annotation in the split-window-takeoff window
  Then the count based item is unlinked from the annotation in the Primary Drawing Window and Primary Application Window

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Unlink a Length based Favorite Item from Primary Application Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length based Trade Service item from Favorites in Graphical Takeoff
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator unlink the annotation in the split-window-takeoff window
  Then the length based item is unlinked from the annotation in the Primary Drawing Window and Primary Application Window

  Examples:
  | regionIndustry |
  | USElec         |
