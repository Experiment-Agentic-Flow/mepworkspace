import ActiveCanvas from "../+state/active-canvas";
import { ActiveKeys } from "../+state/active-keys";
import Config from "../config/config";
import Constants from "../config/constants";
import Calculate from "../core/calculate";
import CallbackHandler from "../core/callback-handler";
import Connection, { ObjectConnection } from "../core/connection";
import ObjectFactory from "../core/object-factory";
import Utilities from "../core/utilities";

 /** Scale calibration Tool
 *  captures the distance in pixels between 2 points and calculates the ratio for use by the scale setting feature
 * 
 *  canvas.manager.js init calls bindToolCalibrateScale
 *  set ActiveCanvas.calibratingScale = true to activate
 * 
 * Callbacks: 
 *          CALLBACK.calibrationCompleteCallBack
 *          CALLBACK.presentCalibratedScaleCallBack    
 */
export default class CalibrateScaleTool {

    static bindToolCalibrateScale() {

        var line: any;
        var circle: any;
        var circle2: any;

        var temp = 0;
        var runStarted = false;
        var options = {
            groupId: '',
            groupType: 'calibrationLine',
            ordinal: 0
        };
        var lastLength = 0;
        var mouseDown: false;

        ActiveCanvas.canvas.on('mouse:up',
            function (o: any) {
                if (ActiveCanvas.calibratingScale && o.e.button === 0) {

                    mouseDown = false;

                    ActiveCanvas.canvas.selection = false; //this prevents the selection box while dragging
                    ActiveCanvas.selection = false;
                    var pointer = ActiveCanvas.canvas.getPointer(o.e);

                    var points = [pointer.x, pointer.y, pointer.x, pointer.y];


                    if (line === null || line === undefined) {
                        runStarted = true;

                        line = ObjectFactory.buildLine(options, [pointer.x, pointer.y, pointer.x, pointer.y]);

                        var connection: ObjectConnection[] = [{ attach: "start", line: line }];
                        circle = ObjectFactory.buildCircle(options, line.x1, line.y1);
                        Connection.connect(
                            circle,
                            connection
                        );
                        ActiveCanvas.canvas.add(circle);
                        ActiveCanvas.canvas.add(line);
                    } else if (runStarted === true) {
                        var x2, y2;

                        if ((ActiveCanvas.polarMode && ActiveKeys.keys.active !== 'Control') || (!ActiveCanvas.polarMode && ActiveKeys.keys.active === 'Control')) {

                            var calcPoints = Calculate.calculatePolarAngle(line.x1, line.y1, pointer.x, pointer.y);
                            x2 = calcPoints.x2;
                            y2 = calcPoints.y2;
                        } else {
                            x2 = pointer.x;
                            y2 = pointer.y;
                        }

                        line.set({ x2: x2, y2: y2 })
                            .set('scaleX', 1)
                            .set('scaleY', 1);

                        var connections2: ObjectConnection[] = [{ attach: "end", line: line }];

                        circle2 = ObjectFactory.buildCircle(options, line.x2, line.y2);
                        Connection.connect(
                            circle2,
                            connections2
                        );
                        runStarted = false;
                        ActiveCanvas.canvas.add(circle2);
                        ActiveCanvas.canvas.requestRenderAll();
                        ActiveCanvas.canvas.fire(Constants.EVENTS.calculateCalibration);
                    }


                }
            });

        ActiveCanvas.canvas.on('mouse:move',
            function (o) {

                if (ActiveCanvas.calibratingScale) {

                    if (runStarted) {
                        var pointer = ActiveCanvas.canvas.getPointer(o.e);

                        var x2, y2;

                        if ((ActiveCanvas.polarMode && ActiveKeys.keys.active !== 'Control') || (!ActiveCanvas.polarMode && ActiveKeys.keys.active === 'Control')) {

                            var points = Calculate.calculatePolarAngle(line.x1, line.y1, pointer.x, pointer.y);
                            x2 = points.x2;
                            y2 = points.y2;
                        } else {
                            x2 = pointer.x;
                            y2 = pointer.y;
                        }
                        line.set({ x2: x2, y2: y2 });


                        var rawLength = Calculate.lineLength(line.x1, line.y1, pointer.x, pointer.y);
                        line.rawLength = rawLength;
                        line.setCoords();
                        ActiveCanvas.canvas.requestRenderAll();



                    }
                }
            });

        ActiveCanvas.canvas.on(Constants.EVENTS.calculateCalibration,
            function (o) {
                if (ActiveCanvas.knownLength.value > 0 &&
                    ActiveCanvas.knownLength.uom !== null && 
                    line &&
                    line.rawLength > 0) {
                    calculate();
                }

            });

        ActiveCanvas.canvas.on(Constants.EVENTS.cleanupCalibration,
            function (o) {
                if (ActiveCanvas.calibratingScale) {
                    ActiveCanvas.canvas.remove(circle);
                    ActiveCanvas.canvas.remove(circle2);
                    ActiveCanvas.canvas.remove(line);
                    line = null;
                    circle = null;
                    circle2 = null;
                    options = {
                        groupId: '',
                        groupType: 'calibrationLine',
                        ordinal: 0
                    };
                    ActiveCanvas.calibratingScale = false;
                    ActiveCanvas.canvas.requestRenderAll();
                    CallbackHandler.invoke({ name: Constants.CALLBACK.calibrationCompleteCallBack, type: "notify", data: {} });
                }
            });

        ActiveCanvas.canvas.on('object:modified',
            function (o) {
                if (ActiveCanvas.calibratingScale) {
                    if (ActiveCanvas.knownLength.value > 0 &&
                        ActiveCanvas.knownLength.uom !== null &&
                        line.rawLength > 0) {

                        var rawLength = Calculate.lineLength(line.x1, line.y1, line.x2, line.y2);
                        line.rawLength = rawLength;
                        calculate();
                    }
                }
            });


        function calculate() {

            var linePixelsX = line.x1 - line.x2;
            var linePixelsY = line.y1 - line.y2;

            var lineMetersX = linePixelsX;
            var lineMetersY = linePixelsY;

            var displayUoM = null;

            if (ActiveCanvas.uomList)
                displayUoM = ActiveCanvas.uomList.filter(Utilities.getInUoM)[0];

            var lineLength = (lineMetersX * lineMetersX + lineMetersY * lineMetersY);
            lineLength = Math.sqrt(lineLength);

            lineLength = (lineLength / Config.DRAWING_DPI);

            if (ActiveCanvas.knownLength.uom.isMetric) {
                lineLength = lineLength * Config.CMMULTIPLIER; //comverts to dpcm
                if (ActiveCanvas.uomList)
                    displayUoM = ActiveCanvas.uomList.filter(Utilities.getCMUoM)[0];
            }

            var simplifiedScaleLength = (ActiveCanvas.knownLength.value / lineLength);

            var calculatedScale = {
                screenLength: "1",
                screenUoM: ActiveCanvas.knownLength.uom, // displayUoM,
                drawingLength: simplifiedScaleLength.toFixed(2),
                drawingUoM: ActiveCanvas.knownLength.uom
            };


            ActiveCanvas.canvas.requestRenderAll();


            CallbackHandler.invoke({ name: Constants.CALLBACK.presentCalibratedScaleCallBack, type: "notify", data: { calculatedScale: calculatedScale } });
        }
    };

}