## General Information
The purpose of this library is to provide smart, shareable container(s) to be shared between apps 
for drawing annotations on the canvas.

## The Drawings-Canvas-Base container
#### Location: `/containers/drawings-canvas-base`
Using this smart container within your apps will provide you with a canvas,
drawings, and a toolbar to allow you to draw shapes and annotations on your selected drawing within an estimate.
This component is currently used within LiveCount and HCUI apps as a Graphical-Takeoff component, with HCUI version had 
a bit more add-on functionality built on top of the drawings-canvas-base. It provides drawings management to upload, select
, delete drawings. It allows you to select a scale for a drawing. It provides a toolbar with pre-defined shapes that can be drawn on the canvas

###How to use
Simply import this module in one of your modules and then you can 
drop this tag on the template **`<mep-drawings-base>`** with the required inputs and outputs and you should be good to go.

##Inputs
###selectedItemId 

Defines what ID to assign to a drawn annotation. This could be an EstimateLineItemId or something similar.

###canvasContextMenuCommands 

Defines the list of context menu commands. These will be displayed when you right-click on the canvas when drawing on the canvas.

##Outputs(Events emitted by the component)
###scaleChanged

Emits when the scale of the drawing is changed. It allows you to determine if you need to perform additional action(s) 
such as ***updating quantities***. Returns **{ previousScale: Scale, newScale: Scale }**

###canvasDrawingChanged

Emits when a drawing is changed by clicking on the drawing tabs and selecting a different drawing from the list. 
Returns **{ drawingId: string, isScaleSet: boolean, isDigitalDrawing : boolean}**


###runEnded

Emits when a Run as ended to indicate that you finished drawing an annotation
E.g. When you plot multiple dots/lines and press Enter. 

###afterCalibrationComplete

Emits when the calibration is complete for a custom scale. E.g. When you click 'Calibrate Scale' from the scale dropdown and calibrate a scale.
Returns **{ currentScale: Scale, calculatedScale: Scale, activeDrawing: Drawing }**


###canvasAnnotationsUpdated

Emits when the existing annotations are updated by either moving the position of the count base items (dots) or making the lines longer or shorter. 
NOTE: This is fired after every change, i.e if you annotation has 5 lines, then each move will trigger this event.
Returns Object **{annotationGroup: AnnotationGroup, quantity: number}**

###canvasAnnotationsDeleted

Emits when the user selects an annotation, hits the DEL key on the keyboard and clicks confirm on the delete annotation dialog. 
Returns **Object{itemId: string, itemDescription: string }**

###canvasContextMenuItemClicked

Emits when an menu-item on the canvas context menu is clicked.
Returns **command: string**


# shared-annotations-feature
This library was generated with [Nx](https://nx.dev).

## Running unit tests
Run `nx test shared-annotations-feature` to execute the unit tests.
