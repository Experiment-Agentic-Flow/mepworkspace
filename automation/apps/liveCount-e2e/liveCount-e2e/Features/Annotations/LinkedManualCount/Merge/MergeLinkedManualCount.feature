@MergeLinkedManualCountAnnotation
Feature: Merge Linked Manual Count Annotation

@mergeCount
Scenario: Merge existing linked manual count into existing unlinked manual count
  Given the estimator for LcSelenium has logged in
  When the estimator merges the linked manual count point group into the unlinked manual count point group
  Then the estimator validates the merged linked manual count via the Annotation Properties Side Panel

@mergeManualCount @invalidMerge
Scenario: Merge placed linked manual count annotation to linked length annotation
  Given the estimator for LcSelenium has logged in
  When the estimator merges a linked manual count with a linked length annotation
  Then the estimator merges the linked count into itself
  And the estimator merges the linked count annotation into another linked count


