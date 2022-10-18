@ignore
Feature: Detached Windows
	Detached Windows tests


Scenario: Detached Windows - Open
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project 
	And the estimator has Uploaded drawings with setting scales
	And Navigate to takeoff page
	And Draw a length and count annotations
	When the estimator click on Drawing List
	And the estimator click on Detach Window icon right alinged to drawing name in list
	Then canvas opens in detached window
	And annotations on main window should also be visible on detach window
	And The top bar shall not show Hamburger menu to expand/collapse the side navigation, Gainsight / Question mark icon, Profile icon	 And The side navigation shall not be shown on a detached window( do not want the estimator to be able to navigate to other pages within the application from DW.)
  And The topbar shall show the LiveCount logo but the estimator is not able to click on it.
  And The canvas toolbar (with the scale, style, layer, annotation icons, etc.) shall not be shown on a detached window
	And the estimator shall always be in Pan mode on a detached window and therefore not be able to select or modify annotations on the drawing
	And  The left toolbar on a detached window shall be shown Pan mode,Zoom in, Zoom out, Actual Size, Fit to Window, Rotate Left, Rotate Right
	And The drawing list dropdown shall be shown on a detached window
   	 
	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

Scenario: change drawings on the detached window
  Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project 
	And the estimator has Uploaded drawings with setting scales
	And Navigate to takeoff page
	And Draw a length and count annotations
	And the estimator click on Drawing List
	And the opens a detach window for a drawing
  When the estimator selects/change a drawing from the drawing list dropdown on a detach window
	Then  the selected drawing will be displayed on the canvas
	And Only the selected drawing (drawing that is shown on the canvas) shall be highlighted in the drawing list dropdown (in blue)

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

Scenario: Different detached windows 
  Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project 
	And the estimator has Uploaded drawings with setting scales
	And Navigate to takeoff page
	And Draw a length and count annotations
	And the estimator click on Drawing List
	And the opens a detach window for a drawing
  When the estimator click on Drawing List again to opens different detached windows for a different drawing
  Then  Different detached windows can display different drawings

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |
		
Scenario: Update detach window when add/edit/delete annotations
  Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project 
	And the estimator has Uploaded drawings with setting scales
	And Navigate to takeoff page
	And Draw a length and count annotations
	And the estimator click on Drawing List
	And the opens a detach window for a drawing
  When  the estimator makes changes(add/edit/delete) to a drawing on the main window
	And  the same drawing is opened on a detached window
  Then  the drawing on the detached window shall be updated with these changes.

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |


