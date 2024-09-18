@NamedViews
Feature: Create Named Views

@createNamedView
Scenario: Create a named view and access it from multiple drawings and then delete the view
  Given the estimator for LcSelenium has logged in

  And the estimator creates named View A on drawing one
  When the estimator accesses named View A from drawing one
  Then estimator is able to select the annotation on drawing one

  And given the estimator creates named View B on drawing one
  When the estimator accesses named View B from drawing two
  Then estimator is able to select the annotation on drawing one

  And when the estimator deletes View A from drawing one
  


