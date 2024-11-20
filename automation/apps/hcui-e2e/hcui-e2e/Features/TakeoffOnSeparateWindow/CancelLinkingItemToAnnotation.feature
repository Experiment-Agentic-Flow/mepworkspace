@Ignore
#This feature file is tagged with "ignore" due to the bugs HON-29772 and HON-29792.
Feature: CancelLinkingItemToAnnotation

Cancel Linking an item to an annotation

Scenario: Cancel linking an item to a count annotation
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count based Trade Service item in Graphical Takeoff without Annotations
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator cancels linking the item to an annotation
  Then the item remains unlinked from the annotation in the Primary Drawing Window and Primary Application Window

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Cancel linking an item to a length annotation
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length based Trade Service item in Graphical Takeoff without Annotations
  When the estimator clicks on Separate Windows button
  And the estimator clicks on the tab with the Primary Application Window
  And the estimator cancels linking the item to an annotation
  Then the item remains unlinked from the annotation in the Primary Drawing Window and Primary Application Window

  Examples:
  | regionIndustry |
  | USElec         |
