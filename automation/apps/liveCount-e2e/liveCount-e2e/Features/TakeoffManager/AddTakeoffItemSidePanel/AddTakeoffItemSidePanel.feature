Feature: AddTakeoffItemSidePanel

Scenario: When at least one of the Quantities in a Takeoff Item is linked to an annotation, the estimator shouldn't be able to change the Item Type
  Given the estimator for <regionIndustry> has logged in
  And created a new job, uploaded the drawing, set the scale, and navigated to the Quantity Takeoff page
  When the estimator opens the Add Takeoff Item side panel, enters the Item Description, selects Window from the Item Type dropdown, and links the Count quantity to an annotation
  Then the estimator shouldn't be able to change the Item Type in the New Takeoff Item side panel

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Metric (centimeters, meters) |

@ignore
Scenario: The quantity field's value as well as the linked annotation should be removed when you click the Clear icon
  Given the estimator for <regionIndustry> has logged in
  And created a new job, uploaded the drawing, set the scale, and navigated to the Quantity Takeoff page
  And opened the Add Takeoff Item side panel, entered the Item Description, selected Window from the Item Type dropdown, and linked the Count quantity to an annotation
  When the estimator clicks the Clear icon in the Count quantity field
  And clicks the Add Takeoff button in the Add Takeoff Item side panel
  Then the Count quantity cell for the added Takeoff Item should be empty
  And the annotation linked to the Count quantity field should be deleted

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Metric (centimeters, meters) |

Scenario: The quantity field can't be manually edited once the estimator has started annotating the drawing
  Given the estimator for <regionIndustry> has logged in
  And created a new job, uploaded the drawing, set the scale, and navigated to the Quantity Takeoff page
  When the estimator opens the Add Takeoff Item side panel, enters the Item Description, selects Window from the Item Type dropdown, and links the Count quantity to an annotation
  Then the Count quantity field should be disabled for editing

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Metric (centimeters, meters) |

Scenario: Linking an annotation to the quantity should override any existing manual entry in the quantity field.
  Given the estimator for <regionIndustry> has logged in
  And created a new job, uploaded the drawing, set the scale, and navigated to the Quantity Takeoff page
  And opened the Add Takeoff Item side panel, entered the Item Description, selected Window from the Item Type dropdown, and manually entered a value in the Count quantity field
  When the estimator links the Count quantity to an annotation
  Then the value entered in the Count quantity field should be overridden by the value of the linked annotation

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Metric (centimeters, meters) |
