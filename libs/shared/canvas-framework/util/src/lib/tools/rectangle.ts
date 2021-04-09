import ActiveCanvas from "../+state/active-canvas";
import ActiveMode from "../+state/active-mode";
import ActiveTool from "../+state/active-tool";
import Config from "../config/config";
import Constants from "../config/constants";
import Calculate from "../core/calculate";
import ObjectFactory from "../core/object-factory";
import Utilities from "../core/utilities";

/** Rectangle Tool
*  Draws a simple rectangle with no connecting lines, rectangle area and Perimeter are calculated and displayed
* 
*  canvas.manager.js init calls bindToolRectangle
*  set self.tool.name = 'rectangle' to activate
* 
* Note: rectangle is saved in events.object.js onNewObjectAdded  (confusing I know) TODO: make less confusing 
* 
*/
export default class RectangleTool {

    static bindToolRectangle() {
        var mouseState: any;
        var rectangle: any;
        var mouseStartCoord: any;

        var options = {
            groupId: '',
            groupType: 'rectangle',
            detailScaleMultiplier: 0,
            workspaceId: ''
        };
        var checkedDetailScale = false;
        var isRectangle = function () {
            return ActiveTool.tool && 'rectangle' === ActiveTool.tool.name && ActiveMode.mode.name !== Constants.MODES.pan;
        };

        ActiveCanvas.canvas.on('mouse:down',
            function (event) {
                if (isRectangle()) {
                    mouseStartCoord = ActiveCanvas.canvas.getPointer(event.e);
                    mouseState = 'down';
                    ActiveCanvas.canvas.selection = false;
                    options.groupId = Utilities.generateGuid();
                    rectangle = ObjectFactory.buildRectangle(options, mouseStartCoord.y, mouseStartCoord.x, 0, 0);
                    Utilities.setObjectSpecialStyle(rectangle);
                    rectangle.setCoords();
                    ActiveCanvas.canvas.add(rectangle);

                    if (!checkedDetailScale) {
                        var detailScale = Utilities.getDetailScale(rectangle);
                        rectangle.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                        rectangle.workspaceId = detailScale.workspaceId;
                        options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                        options.workspaceId = detailScale.workspaceId;
                        checkedDetailScale = true;
                    }

                }
            });

        ActiveCanvas.canvas.on('mouse:up',
            function (event) {
                if (isRectangle()) {
                    mouseState = 'up';
                    if (rectangle) {
                        // Remove object if mouse didn't move anywhere
                        var coords = ActiveCanvas.canvas.getPointer(event.e);
                        if (coords.x === mouseStartCoord.x && coords.y === mouseStartCoord.y) {
                            ActiveCanvas.canvas.remove(rectangle);
                        } else {
                            rectangle.setCoords();
                            ActiveCanvas.canvas.fire(Constants.EVENTS.newObjectAdded, rectangle);
                            rectangle = null;
                            options.detailScaleMultiplier = 0;
                            options.workspaceId = '';
                            checkedDetailScale = false;
                            ActiveCanvas.canvas.remove(ActiveCanvas.rectangleAreaText);
                            ActiveCanvas.canvas.remove(ActiveCanvas.rectangleLengthText);
                            Utilities.resetActiveTool();
                        }
                    }
                    //ActiveCanvas.canvas.selection = true;
                    ActiveCanvas.canvas.requestRenderAll();
                }

            });

        ActiveCanvas.canvas.on('mouse:move',
            function (event: any) {

                if (isRectangle() && mouseState === 'down') {
                    // Resize object as mouse moves
                    var coords = ActiveCanvas.canvas.getPointer(event.e);

                    var width = coords.x - mouseStartCoord.x;
                    var height = coords.y - mouseStartCoord.y;
                    ActiveCanvas.canvas.remove(ActiveCanvas.rectangleAreaText);
                    ActiveCanvas.canvas.remove(ActiveCanvas.rectangleLengthText);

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
                    // render the dimensions text on the object
                    if (Config.DRAWINGSCALE.scaleType !== 'NoScale') {
                        ActiveCanvas.rectangleAreaText.set({ left: rectangle.left, top: rectangle.top, text: Config.area + ': ' + rectangle.area + Config.DRAWINGSCALE.drawingUoM.abbreviation });
                        // self.rectangleAreaText.setText('Area: ' + rectangle.area + self.DRAWINGSCALE.drawingUoM.abbreviation);
                        ActiveCanvas.canvas.add(ActiveCanvas.rectangleAreaText);

                        ActiveCanvas.rectangleLengthText.set({ left: rectangle.left, top: rectangle.top + 25, text: Config.perimeter + ': ' + rectangle.length + Config.DRAWINGSCALE.drawingUoM.abbreviation });
                        //self.rectangleLengthText.setText('Perimeter: ' + rectangle.length + self.DRAWINGSCALE.drawingUoM.abbreviation);
                        ActiveCanvas.canvas.add(ActiveCanvas.rectangleLengthText);
                    }
                    rectangle.set('left', centerX).set('top', centerY);
                    rectangle.setCoords();
                    ActiveCanvas.canvas.requestRenderAll();
                }
            });
    };
}
