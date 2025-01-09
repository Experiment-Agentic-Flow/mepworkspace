Feature: Manual Labor Takeoff

Scenario: Non Graphical Labor 1 Electrical
Given the estimator for <regionIndustry> has logged in
And the estimator creates a count based item with labor one
When the estimator take off a count item without drawing and labor one
Then the item is displayed in the audit trail with labor one set

  Examples:
		| regionIndustry |
		| USElec         |


Scenario: Non Graphical Labor 2 Electrical
Given the estimator for <regionIndustry> has logged in
And the estimator creates a count based item with labor two
When the estimator take off a count item without drawing and labor two
Then the item is displayed in the audit trail with labor two set

  Examples:
		| regionIndustry |
		| USElec         |

Scenario: Non Graphical Labor 3 Electrical
Given the estimator for <regionIndustry> has logged in
And the estimator creates a count based item with labor three
When the estimator take off a count item without drawing and labor three
Then the item is displayed in the audit trail with labor three set

  Examples:
		| regionIndustry |
		| USElec         |

    
Scenario: Non Graphical Labor NECA Normal Electrical
Given the estimator for <regionIndustry> has logged in
And the estimator creates a count based item with labor neca normal
When the estimator take off a count item without drawing and labor neca normal
Then the item is displayed in the audit trail with labor neca normal set

  Examples:
		| regionIndustry |
		| USElec         |

    
Scenario: Non Graphical Labor NECA Difficult Electrical
Given the estimator for <regionIndustry> has logged in
And the estimator creates a count based item with labor neca difficult
When the estimator take off a count item without drawing and labor neca difficult
Then the item is displayed in the audit trail with labor neca difficult set

  Examples:
		| regionIndustry |
		| USElec         |

    
Scenario: Non Graphical Labor NECA Very Difficult Electrical
Given the estimator for <regionIndustry> has logged in
And the estimator creates a count based item with labor neca very difficult
When the estimator take off a count item without drawing and labor neca very difficult
Then the item is displayed in the audit trail with labor neca very difficult set

  Examples:
		| regionIndustry |
		| USElec         |


Scenario: Non Graphical Labor 1 Mechanical
Given the estimator for <regionIndustry> has logged in
And the estimator creates a count based item with labor one and mechanical
When the estimator take off a count item without drawing and labor one for mechanical
Then the item is displayed in the audit trail with labor one mechanical set

  Examples:
		| regionIndustry |
		| USElec         |

Scenario: Non Graphical Labor 2 Mechanical
Given the estimator for <regionIndustry> has logged in
And the estimator creates a count based item with labor two and mechanical
When the estimator take off a count item without drawing and labor two for mechanical
Then the item is displayed in the audit trail with labor two mechanical set

  Examples:
		| regionIndustry |
		| USElec         |

Scenario: Non Graphical Labor 3 Mechanical
Given the estimator for <regionIndustry> has logged in
And the estimator creates a count based item with labor three and mechanical
When the estimator take off a count item without drawing and labor three for mechanical
Then the item is displayed in the audit trail with labor three mechanical set

  Examples:
		| regionIndustry |
		| USElec         |
