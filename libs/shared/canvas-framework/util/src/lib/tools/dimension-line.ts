import ActiveCanvas from "../+state/active-canvas";
import { ActiveKeys } from "../+state/active-keys";
import ActiveMode from "../+state/active-mode";
import ActiveTool from "../+state/active-tool";
import Config from "../config/config";
import Constants from "../config/constants";
import Calculate from "../core/calculate";
import Connection, { ObjectConnection } from "../core/connection";
import DataSerializer from "../core/data-serializer";
import Decoration from "../core/decoration";
import ObjectFactory from "../core/object-factory";
import Utilities from "../core/utilities";

/** DimensionLine Tool
*  Tool that measures between 2 points
* 
*  canvas.manager.js init calls bindToolDimensionLine
*  set ActiveTool.name = 'dimensionLine' to activate
*  it will use canvas scale for the measurement unless first point is placed inside a workspace with a different scale
* 
*/
export default class DimensionLineTool {
    
    static bindToolDimensionLine() {

        var isDimensionLine = function () {
            return 'dimensionLine' === ActiveTool.name && ActiveMode.name !== Constants.MODES.pan;
        };

        var options = {
            groupId: '',
            groupType: 'dimensionLine',
            ordinal: 0,
            lineEnding: '',
            detailScaleMultiplier: 0,
            workspaceId: ''
        };

        var runStarted = false;
        var checkedDetailScale = false;
        var line: any;
        var endVertex: any;
        var startVertex: any;
        var objectsToSave: any[] = [];

        ActiveCanvas.canvas.on('mouse:up',
            function (event: any) {
                if (isDimensionLine() && event.e.button === 0) {

                    if (runStarted) {
                        runStarted = false;
                        options.groupId = '';
                        checkedDetailScale = false;
                        DataSerializer.saveObjects(objectsToSave, { isNew: true, unCount: false, notify: false, context: null });
                        objectsToSave.length = 0;
                        Utilities.resetActiveTool();
                        return;
                    } else {
                        runStarted = true;
                        var pointer = ActiveCanvas.canvas.getPointer(event.e);
                        options.groupId = Utilities.generateGuid();

                        line = ObjectFactory.buildLine(options, [pointer.x, pointer.y, pointer.x, pointer.y]);
                        var lengthText = Decoration.drawLengthText('', null);
                        Decoration.attach(line, lengthText, true);

                        options.lineEnding = 'doubleLine';
                        options.ordinal = 0;
                        startVertex = ObjectFactory.buildAmorphousVertex(options, line.x2, line.y2);

                        options.ordinal = 1;
                        endVertex = ObjectFactory.buildAmorphousVertex(options, line.x1, line.y1);

                        var connectionStart: ObjectConnection[] = [{ attach: "start", line: line, mirror: true, mirrorObj: endVertex }];
                        var connectionEnd: ObjectConnection[] = [{ attach: "end", line: line, mirror: true, mirrorObj: startVertex }];

                        Connection.connect(
                            startVertex,
                            connectionStart
                        );

                        Connection.connect(
                            endVertex,
                            connectionEnd
                        );


                        ActiveCanvas.canvas.add(line);
                        ActiveCanvas.canvas.add(startVertex);
                        ActiveCanvas.canvas.add(endVertex);

                        objectsToSave.push(endVertex);
                        objectsToSave.push(startVertex);
                        objectsToSave.push(line);

                        if (!checkedDetailScale) {
                            var detailScale = Utilities.getDetailScale(startVertex);
                            options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                            options.workspaceId = detailScale.workspaceId;
                            line.detailScaleMultiplier = options.detailScaleMultiplier;
                            line.workspaceId = options.workspaceId;
                            startVertex.detailScaleMultiplier = options.detailScaleMultiplier;
                            startVertex.workspaceId = options.workspaceId;
                            endVertex.detailScaleMultiplier = options.detailScaleMultiplier;
                            endVertex.workspaceId = options.workspaceId;
                            for (var i = 0; i < objectsToSave.length; i++) {
                                objectsToSave[i].detailScaleMultiplier = options.detailScaleMultiplier;
                                objectsToSave[i].workspaceId = options.workspaceId;
                            }
                            checkedDetailScale = true;
                        }



                    }
                }
            });

        ActiveCanvas.canvas.on('mouse:move',
            function (event) {
                if (isDimensionLine()) {

                    if (!runStarted) {
                        return;
                    }

                    var pointer = ActiveCanvas.canvas.getPointer(event.e);
                    var x2, y2;

                    if ((ActiveCanvas.polarMode && ActiveKeys.keys.active !== 'Control') || (!ActiveCanvas.polarMode && ActiveKeys.keys.active === 'Control')) {

                        var points = Calculate.calculatePolarAngle(line.x1, line.y1, pointer.x, pointer.y);
                        x2 = points.x2;
                        y2 = points.y2;
                    } else {
                        x2 = pointer.x;
                        y2 = pointer.y;
                    }
                    line.set({
                        'x2': x2,
                        'y2': y2,
                        "scaleX": 1,
                        "scaleY": 1
                    });

                    endVertex.set({
                        'left': x2,
                        'top': y2,
                        "scaleX": 1,
                        "scaleY": 1
                    });

                    var rawLength = Calculate.lineLength(line.x1, line.y1, pointer.x, pointer.y);
                    var calcLength = 0;
                    if (options.detailScaleMultiplier) {
                        calcLength = (rawLength * options.detailScaleMultiplier);
                    } else {
                        calcLength = (rawLength * Config.SCALEMULTIPLIER);
                    }

                    calcLength = Math.round(calcLength * 1e2) / 1e2;
                    line.rawLength = rawLength;
                    line.length = calcLength;

                    if (line.decorations) {
                        line.updateDecorations(true);
                        line.showDecorations(true);
                    }


                    var angle = Calculate.lineAngle(line.x1, line.y1, line.x2, line.y2);
                    startVertex.angle = angle;
                    endVertex.angle = angle;
                    line.setCoords();
                    endVertex.setCoords();
                    ActiveCanvas.canvas.requestRenderAll();
                }
            });
    };
}