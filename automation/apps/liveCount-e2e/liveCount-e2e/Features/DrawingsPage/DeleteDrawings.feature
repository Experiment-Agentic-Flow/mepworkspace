@DrawingsPage 
Feature: Lcc Drawings Page Delete Drawings

Scenario: Delete Drawing with Annotations
  Given the estimator for LcSelenium has logged in
  When the estimator deletes a drawing with annotations
  Then the estimator validates the drawing deletion is restricted

  Scenario: Delete Drawing with No Annotations
  Given the estimator for LcSelenium has logged in
  When the estimator deletes a drawing with no annotations
  Then the estimator validates the drawing deletion completes
