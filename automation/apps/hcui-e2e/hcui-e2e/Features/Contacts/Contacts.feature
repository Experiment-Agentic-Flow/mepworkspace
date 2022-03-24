@AutomatedTests
Feature: Contacts
	Basic CRUD operations on Contacts

@contacts
Scenario: Create Contact
	Given the user for <regionIndustry> has logged in
	When the user creates a contact
	Then the contact is created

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

@contacts
Scenario: Delete Contact
	Given the user for <regionIndustry> has logged in
	When the user deletes all contacts
	Then all the contacts are deleted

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


@contacts
Scenario: Edit Contact
	Given the user for <regionIndustry> has logged in
	When the user edits a contact
	Then the contact is edited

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
