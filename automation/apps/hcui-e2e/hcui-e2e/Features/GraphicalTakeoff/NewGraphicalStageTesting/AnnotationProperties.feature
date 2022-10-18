@ignore
Feature: AnnotationPropertiesStageTesting
	Expanded tests for New Graphical Takeoff

@ignore
Scenario: Annotation Properties - Rectangular Workspace
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a rectangular workspace to the canvas
	And selects the annotation
  Then in the Properties panel the estimator, header, name, and scale display
	And the name can be changed
  And the name can't be blank
  And the scale can be changed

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

@ignore
Scenario: Annotation Properties - Polygon Workspace
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a polygon workspace to the canvas
	And selects the annotation
  Then in the Properties panel the estimator, header, name, and scale display
	And the name can be changed
  And the name can't be blank
  And the scale can be changed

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

@ignore
Scenario: Annotation Properties - Polygon
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a polygon to the canvas
	And selects the annotation
  Then in the Properties panel the estimator, header, area, and perimeter display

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

@ignore
Scenario: Annotation Properties - Circle
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a circle to the canvas
	And selects the annotation
  Then in the Properties panel the estimator, header, area, and perimeter display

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

@ignore
Scenario: Annotation Properties - Note
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a note to the canvas
	And selects the annotation
  Then in the Properties panel the estimator, header, and note text display
  And the note text can be changed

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

@ignore
Scenario: Annotation Properties - Line Highlighter
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a line highlighter to the canvas
	And selects the annotation
  Then in the Properties panel the estimator and header display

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

@ignore
Scenario: Annotation Properties - Freehand Highlighter
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a freehand highlighter to the canvas
	And selects the annotation
  Then in the Properties panel the estimator and header display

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


@ignore
Scenario: Annotation Properties - Count annotation - Properties
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a Count annotation with multiple points
	And clicks on one of the points
  Then in the Properties panel the estimator, header, include in count, and total counts display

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


@ignore
Scenario: Annotation Properties - Count annotation - not include in count
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a Count annotation with multiple points
	And clicks on one of the points
  And unticks the checkbox
  Then the point that was selected is not included in count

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

@ignore
Scenario: Annotation Properties - Count annotation - include in count
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a Count annotation with at least one uncounted point
	And clicks on the point
  And ticks the checkbox
  Then the point that was selected is included in count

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

@ignore
Scenario: Annotation Properties - Length annotation - Properties
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a Length annotation with multiple segments
	And clicks on one of the segments
  Then in the Properties panel the estimator, header, include in count, total length, total count, and total segments display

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

@ignore
Scenario: Annotation Properties - Length annotation - not include in count
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a Length annotation with multiple points
	And clicks on one of the points
  And unticks the checkbox
  Then the point that was selected is not included in count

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

@ignore
Scenario: Annotation Properties - Length annotation - include in count
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a Length annotation with at least one uncounted point
	And clicks on the point
  And ticks the checkbox
  Then the point that was selected is included in count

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

@ignore
Scenario: Annotation Properties - Length annotation - not include segment in count
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a Length annotation with multiple segments
	And clicks on one of the segments
  And unticks the checkbox
  Then the segment that was selected is not included in count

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

@ignore
Scenario: Annotation Properties - Length annotation - include segment in count
	Given the estimator for <regionIndustry> has logged in
	When the estimator adds a Length annotation with at least one uncounted segment
	And clicks on that segment
  And ticks the checkbox
  Then the segment that was selected is included in count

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

@ignore
Scenario: Annotation Properties - Login as a different estimator
	Given the estimator for <regionIndustry> has logged in
	And the estimator has added any annotation
	When a different estimator logs in and selects that annotation
  Then the estimator property shows the correct estimator that created the annotation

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
