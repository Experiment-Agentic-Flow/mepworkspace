Feature: ItemLibrary

Tests to create, cancel, edit, delete the ItemLibrary

Scenario: Create a New Folder
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates a folder
	Then the folder is created

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Delete all Folders
	Given the estimator for <regionIndustry> has logged in
	When the estimator deletes all folders
	Then all the folders are deleted

	Examples:
  | regionIndustry |
  | USElec         |

Scenario: Edit a Folder
	Given the estimator for <regionIndustry> has logged in
	When the estimator edits a folder
	Then the folder is edited

	Examples:
  | regionIndustry |
  | USElec         |

Scenario: Create an Item List
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates an item list
	Then the item list is displayed

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Delete all Item List
	Given the estimator for <regionIndustry> has logged in
	When the estimator deletes all item lists
	Then all the item lists are deleted

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Edit an Item List
	Given the estimator for <regionIndustry> has logged in
	When the estimator edits an item list
	Then the item list is edited

	Examples:
  | regionIndustry |
  | USElec         |

Scenario: Create a Subfolder
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates a subfolder in a folder
	Then the subfolder is created inside the folder

	Examples:
  | regionIndustry |
  | USElec         |

Scenario: Create Item List in Folder
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates an item list in a folder
	Then the item list in the folder is created

	Examples:
  | regionIndustry |
  | USElec         |

Scenario: No Folders or Item Lists
	Given the estimator for <regionIndustry> has logged in
	When there are no existing folders or item lists
	Then a graphic is displayed stating that there are no folders or item lists

	Examples:
  | regionIndustry |
  | USElec         |

Scenario: Cancels New Item List Creation
	Given the estimator for <regionIndustry> has logged in
	When the estimator cancels an attempt to create a new Item List
	Then the item is not displayed in the list

	Examples:
  | regionIndustry |
  | USElec         |

Scenario: Cancels New Folder Creation
	Given the estimator for <regionIndustry> has logged in
	When the estimator cancels an attempt to create a new Folder
	Then the folder is not displayed in the list

	Examples:
  | regionIndustry |
  | USElec         |

Scenario: Folder persists after navigating away
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates a folder
  And navigates to another page and back to My Content > Item Library
	Then the folder is displayed in the list

	Examples:
  | regionIndustry |
  | USElec         |

Scenario: Item List persists after navigating away
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates an item list
  And navigates to another page and back to My Content > Item Library
  Then the item list is displayed

 Examples:
  | regionIndustry |
  | USElec         |

Scenario: Item persists after navigating away
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And navigates to another page and back to My Content > Item Library
  Then the item is displayed in the item list
  
  Examples:
  | regionIndustry |
  | USElec         |
