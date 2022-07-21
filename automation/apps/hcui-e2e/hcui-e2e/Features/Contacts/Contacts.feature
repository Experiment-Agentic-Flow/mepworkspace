Feature: Contacts
	Basic CRUD operations on Contacts

@contacts
Scenario: Create Contact
	Given the user for <regionIndustry> has logged in
	When the user creates a contact
	Then the contact is created

  Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

@contacts
Scenario: Delete Contact
	Given the user for <regionIndustry> has logged in
	When the user deletes all contacts
	Then all the contacts are deleted

  Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |


@contacts
Scenario: Edit Contact
	Given the user for <regionIndustry> has logged in
	When the user edits a contact
	Then the contact is edited

  Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

@contacts
Scenario: Cancel Create Contact
	Given the user for <regionIndustry> has logged in
	When the user cancels creates contact
	Then the create contact is cancelled

	Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

@contacts
Scenario: Cancel Edit Contact
	Given the user for <regionIndustry> has logged in
	When the user cancels edit contact
	Then the edit contact is cancelled

  Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

@contacts
Scenario: Cancel Delete Contact
	Given the user for <regionIndustry> has logged in
	When the user cancels deletes contact
	Then the delete contact is cancelled

  Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |
