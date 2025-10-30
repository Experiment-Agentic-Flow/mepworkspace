@ignore
Feature: 3DQTO_SmokeTest

3DQTO - Smoke Tests

Scenario: Add 3D model to the current job
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  When the estimator adds 3D model to the current job
  Then the model is added to the job and displayed in model overview grid

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

Scenario: Verify the takeoff items generated from 3D model in takeoff manager grid
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  When the estimator adds 3D model to the current job
  And the estimator navigates to quantity takeoff page
  Then takeoff item is generated from model and displayed in takeoff manager grid

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

Scenario: Verify default active and inactive columns in manage properties and columns dialog 
	Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  When the estimator adds 3D model to the current job
  And the estimator navigates to the manage properties and columns modal
  Then the default active columns should be displayed in the manage properties and columns modal
  And inactive properties should be displayed in the manage properties and columns modal
  And the same default columns excluding Product Name should be visible in the takeoff grid
Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

Scenario: Verify clicking the "Hide column" box under "Manage properties and columns" will hide respective columns in the grid
	Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  When the estimator adds 3D model to the current job
  And the estimator navigates to the manage properties and columns modal
  And the estimator clicks the Hide column checkbox for a specific column
  Then the column should no longer be visible in the takeoff grid
Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

Scenario: Enable a column to the grid from the inactive list
	Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  When the estimator adds 3D model to the current job
  And the estimator navigates to the manage properties and columns modal
  And the estimator moves properties from inactive to active list
  Then newly added property should be visible in takeoff grid
Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

Scenario: Update Description of a 3D Takeoff Item in the Takeoff Manager Table
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator adds 3D model to the current job
  And the estimator navigates to quantity takeoff page
  When the estimator modifies the description for the first takeoff item
  And presses the tab key
  Then the updated description should be displayed in the takeoff manager grid
    
Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

Scenario: Update Description of a 3D Takeoff element in the Takeoff Manager Table
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator adds 3D model to the current job
  And the estimator navigates to quantity takeoff page
  When the estimator modifies the description for the first takeoff element of a takeoff item
  And presses the tab key
  Then the updated description should be displayed in the takeoff manager grid
    
Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

Scenario: Delete a Takeoff Item 
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator adds 3D model to the current job
  And the estimator navigates to quantity takeoff page
  When the estimator selects an item in the Takeoff Manager Table
  And clicks on delete icon and click  Yes Delete button in the prompt
  Then the delete confirmation toast should be displayed

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |


Scenario: Delete a Takeoff Element 
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator adds 3D model to the current job
  And the estimator navigates to quantity takeoff page
  When the estimator selects an element in the Takeoff Manager Table
  And clicks on delete icon and click  Yes Delete button in the prompt
  Then the delete confirmation toast should be displayed

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

Scenario: Define Takeoff Items 
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator adds 3D model to the current job
  And the estimator navigates to quantity takeoff page
  And the estimator adds properties from inactive to active list
  When the estimator removes add properties in property structure field
  Then takeoff items are generated for the given model based on the selected property structure

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

