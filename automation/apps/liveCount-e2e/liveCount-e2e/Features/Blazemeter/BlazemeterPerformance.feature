@Ignore
Feature: BlazemeterPerformanceTest

  
@BlazemeterPerformanceTest
Scenario: Blazemeter performance test to exercise UI and service funtionality

  Given the estimator for LcSelenium has logged in

  # Service(s) Exercised : Conversion Service & Conversion Console Service, Pattern Inference Service
  When the tester uploads multiple page pdf
  And the tester performs an automated takeoff

  # Service(s) Exercised : Drawing Service, Annotation Service
  When the tester navigates to the canvas and creates a pinned view
  And the tester draws a rectangular workspace and moves it to a new location
  And the tester draws a polygon workspace and moves it to a new location
  And the tester draws an unlinked area and resizes it
  And the tester draws an unlinked length and increases the length
  And the tester draws an unlinked manual count and performs an add to run
  And the tester draws a polygon and resizes it
  And the tester draws a rectangle and resizes it
  And the tester draws a circle and copy pastes it
  And the tester draws note with custom text
  And the tester draws an arrow and moves it to a new location
  And the tester draws a line highlighter and updates its style preset
  And the tester draws a freehand highlighter and update its highlighter color
  And the tester draws a pen annotation and updates its stroke width
  And the tester draws a dimension annotation and decreases the length

  # Service(s) Exercised : Drawing Service, Pattern Service, Drawing Compare Service
  When the tester creates and draws primary auto count search results
  And  the tester auto renames the drawings
  And the tester performs a drawing compare

  # Service(s) Exercised :  Annotation Service, Measurement Report Service, Symbol Point Service
  When the tester update the drawings canvas drawing scale
  And the tester opens the measurement summary and downloads the excel file
  And the tester creates a new symbol point and verifies it is displayed in settings
