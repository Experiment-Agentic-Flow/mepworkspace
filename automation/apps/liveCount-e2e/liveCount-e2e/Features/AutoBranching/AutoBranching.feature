@autoBranching
Feature: Auto Branching 

  @autoBranching
  Scenario: Connect one point to an end point
  Given the estimator for LcSelenium has logged in
  When the estimator connects one manual counted point to an end point
  Then the estimator should see the starting point connected to the end point with correct quantities

  @autoBranching
  Scenario: Connect multiple points to an end point from context menu list
  Given the estimator for LcSelenium has logged in
  When the estimator connects a point in a length run and a manual counted poin to an end point from the context menu list
  Then the estimator should see the starting points connected to the end point with correct quantities

  @autoBranching
  Scenario: Connect multiple points to an end point by select on drawing
  Given the estimator for LcSelenium has logged in
  When the estimator connects a point in a length run and a manual counted point to an end point by selecting on the drawing
  Then the estimator should see the starting points connected to the end point with correct quantities

  @autoBranching @avoidanceArea
  Scenario: Connect multiple points to an end point while not crossing avoidance area
  Given the estimator for LcSelenium has logged in
  When the estimator connects a point in a length run and a manual counted point to an end point while not crossing avoidance area
  Then the estimator should see the route line not crossing the avoidance area and the starting points connected to the end point with correct quantities

  @autoBranching @pathways
  Scenario: Connect point to an end point while following defined pathway route
  Given the estimator for LcSelenium has logged in
  When the estimator connects a manual counted point to an end point while following defined pathway route
  Then the estimator should see the starting point connected to the end point with correct quantities following the pathway route

  @autoBranching @ignorePathways
  Scenario: Connect point to an end point while following orthogonal route
  Given the estimator for LcSelenium has logged in
  When the estimator connects a manual counted point to an end point while ignoring defined pathway by following orthogonal route
  Then the estimator should see the starting point connected to the end point with correct quantities following orthogonal route

  @autoBranching @ignorePathways
  Scenario: Connect point to an end point while following direct route
  Given the estimator for LcSelenium has logged in
  When the estimator connects a manual counted point to an end point while ignoring defined pathway by following direct route
  Then estimator should see the starting point connected to the end point with correct quantities following direct route





