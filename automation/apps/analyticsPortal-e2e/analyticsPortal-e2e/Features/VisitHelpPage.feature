Feature: VisitHelpPage
	Validate the different tiles/cards on HELP page for each User role

#@All
#Scenario: Verify Help page tiles for each User Role
	#Given the user '<UserRole>' has logged in
	#And User opens the Help page
	#When Check each Tile on Help page
	#Then Verify all Tiles are present for this User role

  #    Examples:
		#| UserRole         | 
		#| Internal         | 
		#| Manufacturer     | 
		#| Contractor       |

#@All
#Scenario: Check text on Help page tiles - Internal
	#Given the user '<UserRole>' has logged in
	#And User opens the Help page
	#When Read the text on each Tile on 'Internal' user Help page
  #| User Guide-Mfg | Overview-Ctr | User Guide-Dist | Score-Overview | ReleaseNotes-Mfg | ReleaseNotes-Ctr | ReleaseNotes-Dist | Introduction-Video | ContentPlacement-Video | ContactInfo | Licensing   | 
  #| Help-text1     | Help-text2   | Help-text3      | Help-text4     | Help-text5       | Help-text6       | Help-text7        | Help-text8         | Help-text9             | Help-text10 | Help-text11 |

	#Then Verify text on Help page


  #    Examples:
		#| UserRole         | 
		#| Internal         | 

#@All
#Scenario: Check text on Help page tiles - Manufacturer
	#Given the user '<UserRole>' has logged in
	#And User opens the Help page
	#When Read the text on each Tile on Help page
  #Then Verify text on User Guide
	#Then Verify text on Analytics Score Overview
  #Then Verify text on Release Notes
  #Then Verify text on Introduction Video
  #Then Verify text on Content Placement Video
  #Then Verify text on Contact Information
  #Then Verify text on My Profile
  #Then Verify text on Subscriptions
  #Then Verify text on About
  #Then Verify text on Terms of Service
  #Then Verify text on Licensing

  #    Examples:
		#| UserRole         | 
		#| Manufacturer     |


#@All
#Scenario: Check button operation on Help page tiles that open in new browser tab
	#Given the user '<UserRole>' has logged in
	#And User opens the Help page
	#When Click button: Manufacturer - Open User Guide PDF
	#Then Verify the expected PDF file opens
  #When Click button: Contractor - Open Overview PDF
  #Then Verify the expected PDF file opens
  #When Click button: Distributor - Open User Guide PDF
  #Then Verify the expected PDF file opens
  #When Click button: Overview - Open Overview PDF
 	#Then Verify the expected PDF file opens
  #When Click button: Licensing - Go to Portal
  #Then Verify the Trimble Licensing site opens

    #Examples:
		#| UserRole     | 
		#| Internal     |


#@All
#Scenario: Check button operation on Help page tiles that open videos
	#Given the user '<UserRole>' has logged in
	#And User opens the Help page
	#When Click button: Introduction Video
	#Then Verify the expected video opens and plays
  #When Click button: Content Placement Video
  #Then Verify the expected video opens and plays

    #Examples:
		#| UserRole     | 
		#| Internal     |



#@All
#Scenario: Internal role > Help page: Check button operation on tiles that open modals
	#Given the user '<UserRole>' has logged in
	#And User opens the Help page
	#When Click button: Manufacturer-Open Release Notes
	#Then Verify the expected modal opens
	#When Click button: Contractor-Open Release Notes
  #Then Verify the expected modal opens
  #When Click button: Distributor-Open Release Notes
  #Then Verify the expected modal opens
  #When Click button: Open Contact Information
  #Then Verify the expected modal opens

    #Examples:
		#| UserRole     | 
		#| Internal     |



#@All
#Scenario: Manufacturer role > Help page: Check button operation on tiles that open modals
	#Given the user '<UserRole>' has logged in
	#And User opens the Help page
	#When Click button: Open Contact Information
	#Then Verify the expected modal opens
	#When Click button: Show My Profile
  #Then Verify the expected modal opens
  #When Click button: Show Subscriptions
  #Then Verify the expected modal opens
  #When Click button: Show About Info
  #Then Verify the expected modal opens
  #When Click button: Show Terms
  #Then Verify the expected modal opens

    #Examples:
		#| UserRole        | 
		#| Manufacturer    |

