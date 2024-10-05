@SettingsKeyboardShotcuts
Feature: Keyboard Shortcuts

@SettingsKeyboardShotcuts
Scenario: Verify default and custom keyboard shortcuts on settings and canvas pages
  Given the estimator for LcSelenium has logged in
  When the estimator verifies default keyboard shortcuts
  Then the estimator sets custom keyboard shortcuts
  And the estimator verifies the canvas custom keyboard shortcut list
  And the estimator verifies duplicate keyboard shortcuts are restricted
  And the estimator sets the shortcut keys to default
  
