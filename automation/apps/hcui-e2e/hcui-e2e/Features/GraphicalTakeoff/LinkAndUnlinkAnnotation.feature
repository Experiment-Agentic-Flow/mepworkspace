Feature: Link and Unlink Annotation

Tests to verify Link and Unlink Annotation

############################################################ HON-22870 - Implementation ######################

Scenario: Link a count only Assembly Item with count Annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff without Annotations
  When the estimator link the annotation to the Count only Assembly
  Then the Count only Assembly is linked to the annotation
  
  Examples:
  | regionIndustry |
  | USElec         |

 


############################################################ spike [ do not execute ]  ######################


#Scenario: Link and Unlink annotation for a count based Assembly
#  Given the estimator for <regionIndustry> has logged in
#  And the estimator creates a project, estimate and uploads a drawing
#  When the estimator takeoff a count based assembly
#  Then verify the Link icon next to the quantity measure
#  And Unlink the annotation
#  And link again and select annotation to link from canvas
#  And verify the Link icon next to the quantity measure again
#  
#Examples:
#  | regionIndustry |
#  | USElec         |

















   ################### implement [ Temp plan] ###########################

  # graphical take off
  # unlink and then link

#  Scenario: Link a count only Assembly Item 
#  Given the estimator for <regionIndustry> has logged in
#  And the estimator takeoff a Count only Assembly item in Graphical Takeoff
#  # when line item is selected and press unlink
# Then verify the Link icon next to the quantity measure
#  And Unlink the annotation
#  And link again and select annotation to link from canvas
#  And verify the Link icon next to the quantity measure again
#
#  Examples:
#  | regionIndustry |
  #| USElec         |
  
