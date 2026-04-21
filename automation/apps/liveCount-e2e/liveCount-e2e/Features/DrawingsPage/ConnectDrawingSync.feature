@ConnectDrawingSync 
Feature: Sync Drawings to Trimble Connect

Scenario: Publish drawings with annotations to Trimble Connect
  Given the estimator for LcSelenium has logged in
  When the estimator draws three segment length annotation on default layer with default style 
  Then the estimator publishes the drawing with annotations to Trimble Connect

  Scenario: Upload individual drawings to Trimble Connect
  Given the estimator for LcSelenium has logged in
  When the estimator uploads multiple page drawing
  Then the estimator uploads individual drawings to Trimble Connect

  Scenario: Sync updated drawing names to  Trimble Connect
  Given the estimator for LcSelenium has logged in
  When the estimator updates drawing names in Lcc Drawings page
  Then the estimator syncs updated drawing names to Trimble Connect


