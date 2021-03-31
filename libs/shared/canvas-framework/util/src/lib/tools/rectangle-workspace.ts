import ActiveCanvas from "../+state/active-canvas";
import ActiveMode from "../+state/active-mode";
import ActiveTool from "../+state/active-tool";
import Config from "../config/config";
import Constants from "../config/constants";
import Calculate from "../core/calculate";
import ObjectFactory from "../core/object-factory";
import Utilities from "../core/utilities";

/** Rectangle Workspace Tool
*  Draws a simple transparent rectangle with optional label and scale 
* 
*  canvas.manager.js init calls bindToolRectangleWorkspace
*  set self.tool.name = 'rectangleWorkspace' to activate
* 
*  Rectangle workspace is not currently being used for truest but will be used for LC.
*  Its primary purpose is to create an area on the canvas that might have a different scale than the rest of the drawing
* 
* Note: rectangle workspace is saved in events.object.js onNewObjectAdded  (confusing I know) TODO: make less confusing 
* 
*/
export default class RectangleWorkspaceTool {
    
    
    static bindToolRectangleWorkspace() {
        var mouseState: any;
        var rectangle: any;
        var mouseStartCoord: any;


        var options = {
            groupId: '',
            groupType: 'rectangleWorkspace',
            label: 'Workspace',
            fontSize: '20',
            fill: '',
            stroke: '',
            baseFill: '',
            baseStroke: '',
            strokeWidth: '',
            baseVertexStroke: '',
            vertexStroke: '',
            jobId: '',
            jobName: '',
            radius: 0,
            width: 0,
            height: 0,
            takeoffId: '',
            takeoffItem: null
        };

        var isRectangleWorkspace = function () {
            return ActiveTool.tool && 'rectangleWorkspace' === ActiveTool.tool.name && ActiveMode.mode.name !== Constants.MODES.pan;
        };

        ActiveCanvas.canvas.on('mouse:down',
            function (event) {
                if (isRectangleWorkspace()) {
                    mouseStartCoord = ActiveCanvas.canvas.getPointer(event.e);
                    mouseState = 'down';
                    ActiveCanvas.canvas.selection = false;
                    options.groupId = Utilities.generateGuid();

                    // workspaces need to be transparent so lets take the selected fill and lighten it to 10%
                    options.fill = Utilities.convertHexToRGBA(ActiveTool.properties.fill, 10);
                    rectangle = ObjectFactory.buildRectangleWorkspace(options, mouseStartCoord.y, mouseStartCoord.x, 0, 0);
                    rectangle.setCoords();
                    ActiveCanvas.canvas.add(rectangle);
                }
            });

        ActiveCanvas.canvas.on('mouse:up',
            function (event) {
                if (isRectangleWorkspace()) {
                    mouseState = 'up';
                    if (rectangle) {
                        // Remove object if mouse didn't move anywhere
                        var coords = ActiveCanvas.canvas.getPointer(event.e);
                        if (coords.x === mouseStartCoord.x && coords.y === mouseStartCoord.y) {
                            ActiveCanvas.canvas.remove(rectangle);
                        } else {
                            rectangle.detailScale = Config.DRAWINGSCALE;
                            rectangle.setCoords();
                            ActiveCanvas.canvas.fire(Constants.EVENTS.newObjectAdded, rectangle);
                            rectangle = null;
                            Utilities.resetActiveTool();
                        }
                    }
                    //ActiveCanvas.canvas.selection = true;
                    ActiveCanvas.canvas.requestRenderAll();
                }

            });

        ActiveCanvas.canvas.on('mouse:move',
            function (event: any) {

                if (isRectangleWorkspace() && mouseState === 'down') {
                    // Resize object as mouse moves
                    var coords = ActiveCanvas.canvas.getPointer(event.e);

                    var width = coords.x - mouseStartCoord.x;
                    var height = coords.y - mouseStartCoord.y;

                    var centerX, centerY;
                    if (event.e.altKey) {
                        centerX = mouseStartCoord.x;
                        centerY = mouseStartCoord.y;
                        width *= 2;
                        height *= 2;
                    } else {
                        centerX = mouseStartCoord.x + 0.5 * width;
                        centerY = mouseStartCoord.y + 0.5 * height;
                    }

                    Calculate.rectangleDimensions(rectangle, Math.abs(width), Math.abs(height));
                    rectangle.set('left', centerX).set('top', centerY);
                    rectangle.setCoords();
                    ActiveCanvas.canvas.requestRenderAll();
                }
            });
    };
}