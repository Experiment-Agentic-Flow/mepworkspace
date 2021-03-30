import ActiveCanvas from "../+state/active-canvas";
import ActiveMode from "../+state/active-mode";
import ActiveRun from "../+state/active-run";
import ActiveTool from "../+state/active-tool";
import Constants from "../config/constants";
import CallbackHandler from "../core/callback-handler";
import DataSerializer from "../core/data-serializer";
import ObjectFactory from "../core/object-factory";
import Selector from "../core/selector";
import Utilities from "../core/utilities";

 /** LinkedView Tool
 *  Creates a link between annotations on the same or different drawings
 * 
 *  canvas.manager.js init calls bindToolLinkedView
 *  set ActiveTool.tool.name = 'linkedView' to activate
 *  This tool creates a hover status for the link point that is captured in the events.cursor.js handler
 * 
 *  Callbacks:
 *            self.CALLBACK.getCurrentRunCallBack
 *            self.CALLBACK.linkedViewInitialPointPlaced
 *            self.CALLBACK.linkedViewSecondaryPointPlaced
 *            self.CALLBACK.cancelRunCallBack
 * 
 */
export default class LinkedViewTool {

    static bindToolLinkedView() {
        var isLinkedView = function () {
            return ActiveTool.tool && 'linkedView' === ActiveTool.tool.name && ActiveMode.mode.name !== Constants.MODES.pan;
        };

        var runStarted = false;
        var point: any;
        var pointList = [];
        var objectsToSave: any[] = [];
        var additionStarts = 0;
        var additionStarted = false;

        var options = {
            groupId: '' as any,
            groupType: 'linkedView',
            ordinal: 0,
            supportHover: true,
            svgPath: '' as any,
            width: 0,
            height: 0,
            counted: true,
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
            takeoffId: '',
            takeoffItem: null
        };

        ActiveCanvas.canvas.on('mouse:up',
            function (event: any) {

                if (isLinkedView() && event.e.button === 0) {
                    options.groupId = ActiveTool.tool.groupId;

                    if (!options.groupId) {
                        options.groupId = Utilities.generateGuid();
                        ActiveTool.tool.groupId = options.groupId;

                    }

                    runStarted = true;
                    var pointer = ActiveCanvas.canvas.getPointer(event.e);

                    options.ordinal = options.ordinal + 1;

                    var svgPath = "assets/img/play2.svg";
                    options.svgPath = svgPath;
                    options.width = 384;
                    options.height = 384;

                    fabric.loadSVGFromURL(svgPath,
                        function (objects) {
                            objects[0].set({
                                fill: "#009ad9"
                            });

                            objects[1].set({
                                fill: "#009ad9"
                            });
                            point = ObjectFactory.buildPathGroup(options, objects, pointer);
                            Utilities.setObjectSpecialStyle(point);
                            point.scaleToWidth(50);
                            point.scaleToHeight(50);

                            point.id = Utilities.generateGuid();
                            if (ActiveCanvas.nextLinkedView) {
                                point.linkedView = ActiveCanvas.nextLinkedView;
                            }

                            ActiveCanvas.canvas.add(point);
                            objectsToSave.push(point);
                            ActiveRun.run = objectsToSave;
                            // self.getCurrentRunCallBack();
                            CallbackHandler.invoke({ name: Constants.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: ActiveRun.run } });
                            ActiveCanvas.canvas.requestRenderAll();

                            endRun();

                        });

                }
            });

        ActiveCanvas.canvas.on('key:down',
            function (e: any) {
                if (isLinkedView() && e.which === Constants.KEY_CODES.Enter) {
                    endRun();
                } else if (isLinkedView() && e.which === Constants.KEY_CODES.Escape) {
                    cancelRun(false);
                }
            });

        ActiveCanvas.canvas.on(Constants.EVENTS.endRun,
            function () {
                if (isLinkedView()) {
                    endRun();
                }
            });

        ActiveCanvas.canvas.on(Constants.EVENTS.cancelRun,
            function (external: any) {
                if (isLinkedView()) {
                    cancelRun(external);
                }
            });

        function endRun() {
            runStarted = false;
            DataSerializer.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:true, context: null, runEnded: true});
            if (ActiveCanvas.nextLinkedView) {
               // var view = self.linkedViewSecondaryPointPlaced(point);
                var view = CallbackHandler.invoke({ name: Constants.CALLBACK.linkedViewSecondaryPointPlaced, type: "notify", data: { point: point } });

                if (point.linkedView.revisionId === ActiveCanvas.drawingId) {

                    var firstPoint = Selector.getAnnotationById(point.linkedView.targetAnnotationId);
                    firstPoint.set('linkedView', view);
                    ActiveCanvas.canvas.requestRenderAll();


                }

                ActiveCanvas.nextLinkedView = null;
            } else {
               CallbackHandler.invoke({ name: Constants.CALLBACK.linkedViewInitialPointPlaced, type: "notify", data: { point: point } });
            }

            resetToolState();
        }

        function cancelRun(external: boolean) {
            runStarted = false;

            for (var obj in objectsToSave) {
                if (objectsToSave.hasOwnProperty(obj)) {
                    if (ActiveTool.tool.isAddition && obj < additionStarts.toString()) {
                        //if addition dont erase the last vertex
                    } else {
                        ActiveCanvas.canvas.remove(objectsToSave[obj]);
                    }
                }
            }
            resetToolState();
            //  self.cancelRunCallBack(external);
            CallbackHandler.invoke({ name: Constants.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external } });
        }

        function resetToolState() {

            options.groupId = '';
            options.counted = true;
            options.takeoffId = '';
            objectsToSave.length = 0;
            options.ordinal = 0;
            options.fill = '';
            options.baseFill = '';
            options.baseStroke = '';
            options.baseVertexStroke = '';
            options.stroke = '';
            options.vertexStroke = '';
            additionStarts = 0;
            additionStarted = false;
            Utilities.resetActiveTool();
        }
    };
}