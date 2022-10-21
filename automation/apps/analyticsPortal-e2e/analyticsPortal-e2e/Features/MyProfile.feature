Feature: Test the MyProfile Modal
  Open the MyProfile modal and validate the information on this modal
  Verify the operation of controls on this modal that is available for all User roles

#@All
#Scenario: Display MyProfile information for the User
# Given the user '<UserRole>' has logged in
# When User opens the MyProfile modal
#	Then Profile information for this User is displayed

  #   Examples:
	# | UserRole         | 
 	#	| Internal         | 
	# | Manufacturer     | 
	# | Contractor       |

#@All
 #Scenario: Edit MyProfile for the User
 # Given the user '<UserRole>' has logged in
 # When User opens the MyProfile modal
 # And Update the user-editable fields and Save
 # Then Check that changes are now displayed in MyProfile
  
  #   Examples:
	# | UserRole         | 
 	#	| Internal         | 
	# | Manufacturer     | 
	# | Contractor       |

#@All
 #Scenario: Edit MyProfile - Check Cancel/no change operation
 # Given the user '<UserRole>' has logged in
 # When User opens the MyProfile modal
 # And User updates and clicks Cancel/Close buttons
 # Then Verify no change to user-editable fields

  #  Examples:
	# | UserRole         | 
 	#	| Internal         | 
	# | Manufacturer     | 
	# | Contractor       |

#@All
 #Scenario: Display MyProfile > Choose Company information for Internal User
 # Given the user 'Internal' has logged in
 # When User opens the MyProfile modal
 # And User clicks Choose Customer button
 # Then Verify the default report settings are correct on this tab
 # And Navigate to Reports page and verify Report displayed is correct

  #  Examples:
	# | UserRole         | 
 	#	| Internal         | 

#@All
 #Scenario: Edit MyProfile - Select Contractor report
 # Given the user 'Internal' has logged in
 # When User opens the MyProfile modal
 # And User clicks Choose Customer button
 # And User changes Report Type from Internal to Contractor
 # And User selects a Contractor company and Affiliate by drop-down control
 # Then Verify the information is correct on this tab
 # And Navigate to Reports page and verify Report displayed is correct

  #  Examples:
	# | UserRole         | 
 	#	| Internal         |

#@All
 #Scenario: Edit MyProfile - Select Manufacturer report
 # Given the user 'Internal' has logged in
 # When User opens the MyProfile modal
 # And User clicks Choose Customer button
 # And User changes Report Type from Internal to Manufacturer
 # And User selects a Manufacturer company and Affiliate by drop-down control
 # Then Verify the information is correct on this tab
 # And Navigate to Reports page and verify Report displayed is correct

  #  Examples:
	# | UserRole         | 
 	#	| Internal         |

#@All
 #Scenario: Edit MyProfile - Select Internal report
 # Given the user 'Internal' has logged in
 # When User opens the MyProfile modal
 # And User clicks Choose Customer button
 # And User changes Report Type from Contractor to Internal
 # Then Verify the information is correct on this tab
 # And Navigate to Reports page and verify Report displayed is correct

  #  Examples:
	# | UserRole         | 
 	#	| Internal         |

#@All
 #Scenario: Edit MyProfile - Select Manufacturer report by text entry
 # Given the user 'Internal' has logged in
 # When User opens the MyProfile modal
 # And User clicks Choose Customer button
 # And User changes Report Type from Internal to Manufacturer
 # And User selects Company by text entry and selects Affiliate
 # Then Verify the information is correct on this tab
 # And Navigate to Reports page and verify Report displayed is correct

  #  Examples:
	# | UserRole         | 
 	#	| Internal         |

#@All
 #Scenario: Edit MyProfile Choose Company - Check cancel/no change operation
 # Given the user 'Internal' has logged in
 # When User opens the MyProfile modal
 # And User clicks Choose Customer button
 # And User changes Report Type from Internal to Manufacturer
 # And User selects a Manufacturer company and Affiliate by drop-down control
 # And User clicks X to check Company field is cleared
 # And User clicks Cancel button
 # Then Verify the information is correct on this tab
 # And Navigate to Reports page and verify Report displayed is correct

  #  Examples:
	# | UserRole         | 
 	# | Internal         |
