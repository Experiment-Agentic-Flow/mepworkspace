@MergeUnlinkedManualCountAnnotation
Feature: Merge Unlinked Manual Count Annotation

@mergeManualCount 
Scenario: Merge placed unlinked manual count annotations
  Given the estimator for LcSelenium has logged in
  When the estimator merges the two separate unlinked manual count annotation groups
  Then the estimator validates the merged unlinked manual count point group via the Annotation Properties Side Panel


@mergeManualCount @invalidMerge
Scenario: Merge placed unlinked manual count annotation to unlinked length annotation
  Given the estimator for LcSelenium has logged in
  When the estimator merges an unlinked manual count with an unlinked length annotation
  Then the estimator merges the unlinked count into itself



