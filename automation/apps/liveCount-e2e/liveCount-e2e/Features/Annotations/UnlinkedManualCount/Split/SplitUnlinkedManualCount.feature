@SplitUnlinkedManualCountAnnotation
Feature: Split Unlinked Manual Count Annotation

@splitLength
Scenario: Split an existing unlinked manual count point group
  Given the estimator for LcSelenium has logged in
  When the estimator splits two points from a five point manual counted point group
  Then the estimator validates the two unlinked point groups created by split
