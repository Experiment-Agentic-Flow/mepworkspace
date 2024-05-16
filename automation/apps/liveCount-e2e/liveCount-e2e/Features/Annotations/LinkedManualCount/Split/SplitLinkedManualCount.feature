@SplitlinkedManualCountAnnotation
Feature: Split Linked Manual Count Annotation

@splitManualCount
Scenario: Split an existing unlinked manual count point group
  Given the estimator for LcSelenium has logged in
  When the estimator splits two points from a five point linked manual counted point group
  Then the estimator validates the linked and unlinked point groups created by split
