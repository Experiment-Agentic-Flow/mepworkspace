@SettingsKeyboardShotcuts
Feature: Keyboard Shortcuts

@SettingsKeyboardShotcuts
Scenario: Verify default and custom keyboard shortcuts on settings and canvas pages
  Given the estimator for LcSelenium has logged in
  And the estimator verifies default keyboard shortcuts
  When the estimator sets custom keyboard shortcuts
  And the estimator verifies the canvas custom keyboard shortcut list
  Then the estimator verifies duplicate keyboard shortcuts are restricted
  And the estimator sets the shortcut keys to default
  
