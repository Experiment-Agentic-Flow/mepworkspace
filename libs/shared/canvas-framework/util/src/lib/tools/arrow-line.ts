import ActiveCanvas from "../+state/active-canvas";
import ActiveMode from "../+state/active-mode";
import ActiveTool from "../+state/active-tool";
import Constants from "../config/constants";
import Calculate from "../core/calculate";
import Connection, { ObjectConnection } from "../core/connection";
import DataSerializer from "../core/data-serializer";
import ObjectFactory from "../core/object-factory";
import Utilities from "../core/utilities";

export default class ArrowLineTool {


    static bindToolArrowLine() {

        var isArrowline = function() {
            return 'arrowLine' === ActiveTool.tool.name && ActiveMode.mode.name !== Constants.MODES.pan;
        };

        var options = {
            groupId: '',
            groupType: 'arrow'
        };

        var runStarted = false;
        var line: any;
        var arrow: any;
        var circle: any;
        var objectsToSave: any[] = [];

        ActiveCanvas.canvas.on('mouse:up',
            function(event: any) {
                if (isArrowline() && event.e.button === 0) {

                    if (runStarted) {
                        runStarted = false;
                        options.groupId = '';
                        DataSerializer.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:false, context: null});
                        objectsToSave.length = 0;
                        Utilities.resetActiveTool();
                        return;
                    } else {
                        runStarted = true;
                        var pointer = ActiveCanvas.canvas.getPointer(event.e);
                        options.groupId = Utilities.generateGuid();

                        line = ObjectFactory.buildLine(options, [pointer.x, pointer.y, pointer.x, pointer.y]);
                        arrow = ObjectFactory.buildTriangle(options, -45, 20, 20);
                        circle = ObjectFactory.buildCircle(options, line.x2, line.y2);

                        var connectionStart: ObjectConnection[] = [{ attach: "start", line: line, mirror:true, mirrorObj: arrow }];
                        var connectionEnd: ObjectConnection[] = [{ attach: "end", line: line, mirror:true, mirrorObj: circle }];  

                        Connection.connect(
                            circle,
                            connectionStart
                          );

                          Connection.connect(
                            arrow,
                            connectionEnd
                          );




                        ActiveCanvas.canvas.add(line);
                        ActiveCanvas.canvas.add(circle);
                        ActiveCanvas.canvas.add(arrow);



                        objectsToSave.push(arrow);
                        objectsToSave.push(circle);
                        objectsToSave.push(line);

                    }
                }
            });

        ActiveCanvas.canvas.on('mouse:move',
            function(event) {
                if (isArrowline()) {

                    if (!runStarted) {
                        return;
                    }

                    var pointer = ActiveCanvas.canvas.getPointer(event.e);

                    line.set({
                        'x2': pointer.x,
                        'y2': pointer.y,
                        "scaleX": 1,
                        "scaleY": 1
                    });

                    arrow.set({
                        'left': pointer.x,
                        'top': pointer.y,
                        "scaleX": 1,
                        "scaleY": 1
                    });

                    var angle = Calculate.lineAngle(line.x1, line.y1, line.x2, line.y2);
                    arrow.angle = angle + 90;
                    arrow.setCoords();
                    line.setCoords();
                    ActiveCanvas.canvas.requestRenderAll();
                }
            });
    };
}




// var MEPCanvas = (function (self) {
// /** Arrow Tool
//  *  Simple tool to display a line with an arrow, line can be reposititoned by dragging the arrow vertex or the base circle
//  * 
//  *  canvas.manager.js init calls bindToolArrowLine
//  *  set self.tool.name = 'arrowLine' to activate
//  * configure styles by changing values of self.toolProperties in canvas.manager.js
//  */

//     self.bindToolArrowLine = function() {

//         var isArrowline = function() {
//             return 'arrowLine' === self.tool.name && self.mode.name !== self.MODES.pan;
//         };

//         var options = {
//             groupId: '',
//             groupType: 'arrow'
//         };

//         var runStarted = false;
//         var line, arrow, circle;
//         var objectsToSave = [];

//         ActiveCanvas.canvas.on('mouse:up',
//             function(event) {
//                 if (isArrowline() && event.e.button === 0) {

//                     if (runStarted) {
//                         runStarted = false;
//                         options.groupId = '';
//                         self.data.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:false, context: null});
//                         objectsToSave.length = 0;
//                         Utilities.resetActiveTool();
//                         return;
//                     } else {
//                         runStarted = true;
//                         var pointer = ActiveCanvas.canvas.getPointer(event.e);
//                         options.groupId = Utilities.generateGuid();

//                         line = ObjectFactory.buildLine(options, [pointer.x, pointer.y, pointer.x, pointer.y]);
//                         arrow = ObjectFactory.buildTriangle(options, -45, 20, 20);
//                         circle = ObjectFactory.buildCircle(options, line.x2, line.y2, null, line);

//                         var connectionStart = [{ attach: "start", line: line, mirror:true, mirrorObj: arrow }];
//                         var connectionEnd = [{ attach: "end", line: line, mirror:true, mirrorObj: circle }];  

//                         self.connections.connect(
//                             circle,
//                             connectionStart
//                           );

//                           self.connections.connect(
//                             arrow,
//                             connectionEnd
//                           );




//                         ActiveCanvas.canvas.add(line);
//                         ActiveCanvas.canvas.add(circle);
//                         ActiveCanvas.canvas.add(arrow);



//                         objectsToSave.push(arrow);
//                         objectsToSave.push(circle);
//                         objectsToSave.push(line);

//                     }
//                 }
//             });

//         ActiveCanvas.canvas.on('mouse:move',
//             function(event) {
//                 if (isArrowline()) {

//                     if (!runStarted) {
//                         return;
//                     }

//                     var pointer = ActiveCanvas.canvas.getPointer(event.e);

//                     line.set({
//                         'x2': pointer.x,
//                         'y2': pointer.y,
//                         "scaleX": self.scale,
//                         "scaleY": self.scale
//                     });

//                     arrow.set({
//                         'left': pointer.x,
//                         'top': pointer.y,
//                         "scaleX": self.scale,
//                         "scaleY": self.scale
//                     });

//                     var angle = self.calculate.lineAngle(line.x1, line.y1, line.x2, line.y2);
//                     arrow.angle = angle + 90;
//                     arrow.setCoords();
//                     line.setCoords();
//                     ActiveCanvas.canvas.requestRenderAll();
//                 }
//             });
//     };

//     return self;
// }(MEPCanvas || {}));