@NamedViews
Feature: Create Named Views

@createNamedView
Scenario: Create a named view and access it from multiple drawings and then delete the view
  Given the estimator for LcSelenium has logged in

  And the estimator creates a named view, View A on multipage drawing one
  When the estimator accesses the named view, View A from multipage drawing one
  Then estimator is able to select the annotation on multipage drawing one

  And given the estimator creates a named view, View B on multipage drawing one
  When the estimator accesses the named view, View B from multipage drawing two
  Then estimator is able to select the annotation on multipage drawing one

  And when the estimator deletes named view, View A from drawing one
  


