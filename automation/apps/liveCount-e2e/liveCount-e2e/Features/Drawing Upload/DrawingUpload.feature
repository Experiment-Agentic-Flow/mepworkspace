@DrawingUpload 
Feature: Lcc Drawing Upload

Scenario: Upload Single Page pdf
  Given the estimator for LcSelenium has logged in
  When the estimator uploads single page pdf drawing
  Then the single page pdf drawing populates the drawings list
  And the uploaded date is defined

Scenario: Upload Single Page tif
  Given the estimator for LcSelenium has logged in
  When the estimator uploads single tif drawing
  Then the single tif drawing populates the drawings list
  And the uploaded date is defined


Scenario: Upload Multiple Page pdf
  Given the estimator for LcSelenium has logged in
  When the estimator uploads multiple page drawing
  Then the named drawings populate the drawings list
  And the uploaded date is defined for each drawing

@ignore
Scenario: Upload Single Page Drawing from Document Manager
  Given the estimator for LcSelenium has logged in
  When the estimator uploads single page drawing from document manager
  Then the single page drawing populates the drawings list




