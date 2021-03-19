import ActiveCanvas from "../+state/active-canvas";
import ActiveMode from "../+state/active-mode";
import ActiveTool from "../+state/active-tool";
import Config from "../config/config";
import Constants from "../config/constants";
import Calculate from "../core/calculate";
import ObjectFactory from "../core/object-factory";
import Utilities from "../core/utilities";

 /** Circle Tool
 *  Draws a simple circle with no connecting lines, circle area and Perimeter are calculated and displayed
 * 
 *  canvas.manager.js init calls bindToolCircle
 *  set self.tool.name = 'circle' to activate
 * 
 * Note: circle is saved in events.object.js onNewObjectAdded  (confusing I know) TODO: make less confusing
 * 
 * Callbacks: 
 *          self.CALLBACK.calibrationCompleteCallBack
 *          self.CALLBACK.presentCalibratedScaleCallBack    
 */
export default class CircleTool {
    
    static bindToolCircle() {


        var options = {
            groupId: '',
            groupType: 'circle',
            detailScaleMultiplier: 0,
            workspaceId: ''
        };

        var mouseState: any;
        var circle: any;
        var mouseStartCoord: any;
        var checkedDetailScale = false;
        var isCircle = function() {
            return 'circle' === ActiveTool.tool.name && ActiveMode.mode.name !== Constants.MODES.pan;
        };

        ActiveCanvas.canvas.on('mouse:down',
            function(event) {
                if (isCircle()) {
                    mouseStartCoord = ActiveCanvas.canvas.getPointer(event.e);
                    mouseState = 'down';
                    options.groupId = Utilities.generateGuid();
                    ActiveCanvas.canvas.selection = false;
                    circle = ObjectFactory.buildCircle(options, mouseStartCoord.x, mouseStartCoord.y);
                    Utilities.setObjectSpecialStyle(circle);
                    circle.setCoords();
                    ActiveCanvas.canvas.add(circle);

                    if (!checkedDetailScale) {
                        var detailScale = Utilities.getDetailScale(circle);
                        circle.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                        circle.workspaceId = detailScale.workspaceId;
                        options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                        options.workspaceId = detailScale.workspaceId;
                        checkedDetailScale = true;
                    }

                }
            });

        ActiveCanvas.canvas.on('mouse:move',
            function(event) {

                if (isCircle() && mouseState === 'down') {
                    var coords = ActiveCanvas.canvas.getPointer(event.e);
                    var radius = Math.abs(mouseStartCoord.x - coords.x);
                    ActiveCanvas.canvas.remove(ActiveCanvas.circleAreaText);
                    ActiveCanvas.canvas.remove(ActiveCanvas.circleLengthText);
                    Calculate.circleDimensions(circle, radius);

                    // render the dimensions text on the object
                    if (Config.DRAWINGSCALE.scaleType !== 'NoScale') {
                        ActiveCanvas.circleAreaText.set({ left: circle.left, top: circle.top, text: 'Area' + ': ' + circle.area + Config.DRAWINGSCALE.drawingUoM.abbreviation });
                        ActiveCanvas.canvas.add(ActiveCanvas.circleAreaText);

                        ActiveCanvas.circleLengthText.set({ left: circle.left + 25, top: circle.top + 25, text: 'Perimeter' + ': ' + circle.length + Config.DRAWINGSCALE.drawingUoM.abbreviation });
                        ActiveCanvas.canvas.add(ActiveCanvas.circleLengthText);
                    }
                    Utilities.setObjectSpecialStyle(circle);
                    circle.setCoords();
                    ActiveCanvas.canvas.requestRenderAll();
                }
            });

        ActiveCanvas.canvas.on('mouse:up',
            function(event) {
                if (isCircle()) {
                    mouseState = 'up';
                    if (circle) {
                        // Remove object if mouse didn't move anywhere
                        var coords = ActiveCanvas.canvas.getPointer(event.e);
                        if (coords.x === mouseStartCoord.x && coords.y === mouseStartCoord.y) {
                            ActiveCanvas.canvas.remove(circle);
                        } else {
                            circle.setCoords();
                            ActiveCanvas.canvas.fire(Constants.EVENTS.newObjectAdded, circle);
                            circle = null;
                            options.groupId = '';
                            options.detailScaleMultiplier = 0;
                            options.workspaceId = '';
                            checkedDetailScale = false;
                            ActiveCanvas.canvas.remove(ActiveCanvas.circleAreaText);
                            ActiveCanvas.canvas.remove(ActiveCanvas.circleLengthText);
                            Utilities.resetActiveTool();
                        }
                    }
                    //ActiveCanvas.canvas.selection = true;

                    ActiveCanvas.canvas.requestRenderAll();
                }

            });
    };
}




// var MEPCanvas = (function (self) {
//  /** Circle Tool
//  *  Draws a simple circle with no connecting lines, circle area and Perimeter are calculated and displayed
//  * 
//  *  canvas.manager.js init calls bindToolCircle
//  *  set self.tool.name = 'circle' to activate
//  * 
//  * Note: circle is saved in events.object.js onNewObjectAdded  (confusing I know) TODO: make less confusing
//  * 
//  * Callbacks: 
//  *          self.CALLBACK.calibrationCompleteCallBack
//  *          self.CALLBACK.presentCalibratedScaleCallBack    
//  */

//     self.bindToolCircle = function() {


//         var options = {
//             groupId: '',
//             groupType: 'circle',
//             detailScaleMultiplier: null,
//             workspaceId: ''
//         };

//         var mouseState, circle, mouseStartCoord;
//         var checkedDetailScale = false;
//         var isCircle = function() {
//             return 'circle' === self.tool.name && self.mode.name !== self.MODES.pan;
//         };

//         ActiveCanvas.canvas.on('mouse:down',
//             function(event) {
//                 if (isCircle()) {
//                     mouseStartCoord = ActiveCanvas.canvas.getPointer(event.e);
//                     mouseState = 'down';
//                     options.groupId = Utilities.generateGuid();
//                     ActiveCanvas.canvas.selection = false;
//                     circle = self.objects.buildCircle(options, mouseStartCoord.x, mouseStartCoord.y, null, null);
//                     Utilities.setObjectSpecialStyle(circle);
//                     circle.setCoords();
//                     ActiveCanvas.canvas.add(circle);

//                     if (!checkedDetailScale) {
//                         var detailScale = Utilities.getDetailScale(circle);
//                         circle.detailScaleMultiplier = detailScale.detailScaleMultiplier;
//                         circle.workspaceId = detailScale.workspaceId;
//                         options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
//                         options.workspaceId = detailScale.workspaceId;
//                         checkedDetailScale = true;
//                     }

//                 }
//             });

//         ActiveCanvas.canvas.on('mouse:move',
//             function(event) {

//                 if (isCircle() && mouseState === 'down') {
//                     var coords = ActiveCanvas.canvas.getPointer(event.e);
//                     var radius = Math.abs(mouseStartCoord.x - coords.x);
//                     ActiveCanvas.canvas.remove(self.circleAreaText);
//                     ActiveCanvas.canvas.remove(self.circleLengthText);
//                     self.calculate.circleDimensions(circle, radius);

//                     // render the dimensions text on the object
//                     if (self.DRAWINGSCALE.scaleType !== 'NoScale') {
//                         self.circleAreaText.set({ left: circle.left, top: circle.top, text: self.area + ': ' + circle.area + self.DRAWINGSCALE.drawingUoM.abbreviation });
//                         ActiveCanvas.canvas.add(self.circleAreaText);

//                         self.circleLengthText.set({ left: circle.left + 25, top: circle.top + 25, text: self.perimeter + ': ' + circle.length + self.DRAWINGSCALE.drawingUoM.abbreviation });
//                         ActiveCanvas.canvas.add(self.circleLengthText);
//                     }
//                     Utilities.setObjectSpecialStyle(circle);
//                     circle.setCoords();
//                     ActiveCanvas.canvas.requestRenderAll();
//                 }
//             });

//         ActiveCanvas.canvas.on('mouse:up',
//             function(event) {
//                 if (isCircle()) {
//                     mouseState = 'up';
//                     if (circle) {
//                         // Remove object if mouse didn't move anywhere
//                         var coords = ActiveCanvas.canvas.getPointer(event.e);
//                         if (coords.x === mouseStartCoord.x && coords.y === mouseStartCoord.y) {
//                             ActiveCanvas.canvas.remove(circle);
//                         } else {
//                             circle.setCoords();
//                             ActiveCanvas.canvas.fire(self.EVENTS.newObjectAdded, circle);
//                             circle = null;
//                             options.groupId = '';
//                             options.detailScaleMultiplier = null;
//                             options.workspaceId = '';
//                             checkedDetailScale = false;
//                             ActiveCanvas.canvas.remove(self.circleAreaText);
//                             ActiveCanvas.canvas.remove(self.circleLengthText);
//                             Utilities.resetActiveTool();
//                         }
//                     }
//                     //ActiveCanvas.canvas.selection = true;

//                     ActiveCanvas.canvas.requestRenderAll();
//                 }

//             });
//     };


//     return self;
// }(MEPCanvas || {}));