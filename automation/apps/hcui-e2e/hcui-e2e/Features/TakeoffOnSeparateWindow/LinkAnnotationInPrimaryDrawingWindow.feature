@Ignore
#This feature file is tagged with "ignore" due to the bugs HON-29772 and HON-29792.
Feature: LinkAnnotationInPrimaryDrawingWindow

Link an item from Primary Application Window
to an annotation from Primary Drawing Window

Scenario: Link a count only Assembly Item with count Annotation in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff without Annotations
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator link the annotation in Primary Drawing Window
  Then the count based item is linked to the annotation in Primary Drawing and Primary Application Windows
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Link a Length only Assembly Item with length Annotation in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length only Assembly item in Graphical Takeoff without Annotations
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator link the annotation in Primary Drawing Window
  Then the length based item is linked to the annotation in Primary Drawing and Primary Application Windows
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Link a Length and Count Assembly Item with length Annotation in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length and Count Assembly item in Graphical Takeoff without Annotations
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator link the annotation in Primary Drawing Window
  Then the length and count based item is linked to the annotation in Primary Drawing and Primary Application Windows
  
Examples:
  | regionIndustry |
  | USElec         |

 Scenario: Link a Length based Trade Service Item with length Annotation in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length based Trade Service item in Graphical Takeoff without Annotations
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator link the annotation in Primary Drawing Window
  Then the length based item is linked to the annotation in Primary Drawing and Primary Application Windows
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Link a Count based Trade Service Item with count Annotation in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count based Trade Service item in Graphical Takeoff without Annotations
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator link the annotation in Primary Drawing Window
  Then the count based item is linked to the annotation in Primary Drawing and Primary Application Windows
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Link a Length based Estimate Item with length Annotation in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length based Estimate Item in Graphical Takeoff without Annotations
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator link the annotation in Primary Drawing Window
  Then the length based item is linked to the annotation in Primary Drawing and Primary Application Windows
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Link a Count based Estimate Item with count Annotation in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count based Estimate Item in Graphical Takeoff without Annotations
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator link the annotation in Primary Drawing Window
  Then the count based item is linked to the annotation in Primary Drawing and Primary Application Windows
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Link a Length based Favorite Item with length Annotation in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length based Favorite Item in Graphical Takeoff without Annotations
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator link the annotation in Primary Drawing Window
  Then the length based item is linked to the annotation in Primary Drawing and Primary Application Windows
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Link a Count based Favorite Item with length Annotation in Primary Drawing Window
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count based Favorite Item in Graphical Takeoff without Annotations
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator link the annotation in Primary Drawing Window
  Then the count based item is linked to the annotation in Primary Drawing and Primary Application Windows
  
Examples:
  | regionIndustry |
  | USElec         |
