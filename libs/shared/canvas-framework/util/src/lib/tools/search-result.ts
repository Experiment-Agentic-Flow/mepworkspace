import _ from "lodash";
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

/** Search Results Tool
*  Used to render the results of a pattern search
*  TODO verify that this is even being used
* 
*  canvas.manager.js init calls bindToolSearchResult
*  set ActiveTool.tool.name = 'searchResults' to activate
* 
* 
*/
export default class SearchResultsTool {

    static bindToolSearchResult() {
        var isSearchResult = function () {
            return ActiveTool.tool && 'searchResults' === ActiveTool.tool.name && ActiveMode.mode.name !== Constants.MODES.pan;
        };

        var runStarted = false;
        var point;
        var type = '';
        var pointList = [];
        var objectsToSave: any[] = [];
        var additionStarts = 0;
        var additionStarted = false;

        var options = {
            groupId: '' as any, //todo make options a type
            groupType: 'searchResults',
            ordinal: 0,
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
            width: 0,
            height: 0,
            takeoffId: '',
            takeoffItem: null
        };

        ActiveCanvas.canvas.on('mouse:up',
            function (event: any) {

                if (isSearchResult() && event.e.button === 0) {
                    options.groupId = ActiveTool.tool.groupId;

                    if (options.groupId !== '' && ActiveTool.tool.isAddition && !additionStarted) {
                        var group = Selector.getObjectGroup(options.groupId);
                        group = _.sortBy(group, 'ordinal');
                        additionStarts = group.length;
                        var lastPoint = _.last(group);
                        options.ordinal = lastPoint.ordinal;
                        options.fill = lastPoint.fill;
                        options.stroke = lastPoint.stroke;
                        options.baseFill = lastPoint.baseFill;
                        options.baseStroke = lastPoint.baseStroke;
                        options.strokeWidth = lastPoint.strokeWidth;
                        options.baseVertexStroke = lastPoint.baseVertexStroke;
                        options.vertexStroke = lastPoint.stroke;
                        options.jobId = lastPoint.jobId;
                        options.jobName = lastPoint.jobName;
                        type = lastPoint.type;
                        if (type === 'circle') {
                            options.radius = lastPoint.radius;
                        } else {
                            options.width = lastPoint.width;
                            options.height = lastPoint.height;
                        }

                        options.takeoffId = lastPoint.takeoffId;
                        options.takeoffItem = lastPoint.takeoffItem;

                        //   if (options.takeoffId) {
                        options.counted = true;
                        //  }
                        for (var i = 0; i < group.length; i++) {
                            objectsToSave.push(group[i]);
                        }

                        additionStarted = true;
                    }
                    runStarted = true;
                    var pointer = ActiveCanvas.canvas.getPointer(event.e);

                    options.ordinal = options.ordinal + 1;

                    if (type === 'circle') {
                        point = ObjectFactory.buildCircle(options, pointer.x, pointer.y);
                    } else {
                        point = ObjectFactory.buildRectangle(options, pointer.y, pointer.x, options.width, options.height);
                    }


                    pointList.push(point);
                    Utilities.setObjectSpecialStyle(point);
                    ActiveCanvas.canvas.add(point);
                    objectsToSave.push(point);
                    ActiveRun.run = objectsToSave;
                    CallbackHandler.invoke({ name: Constants.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: ActiveRun.run } });
                }
            });

        ActiveCanvas.canvas.on('key:down',
            function (e:any) {
                if (isSearchResult() && e.which === Constants.KEY_CODES.Enter) {
                    endRun();
                } else if (isSearchResult() && e.which === Constants.KEY_CODES.Escape) {
                    cancelRun(false);
                }
            });

        ActiveCanvas.canvas.on(Constants.EVENTS.endRun,
            function () {
                if (isSearchResult()) {
                    endRun();
                }
            });

        ActiveCanvas.canvas.on(Constants.EVENTS.cancelRun,
            function (external: any) {
                if (isSearchResult()) {
                    cancelRun(external);
                }
            });

        function endRun() {
            runStarted = false;
            DataSerializer.saveObjects(objectsToSave, { isNew: true, unCount: false, notify: true, context: null, runEnded: true });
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
            CallbackHandler.invoke({ name: Constants.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external } });
        }

        function resetToolState() {
            options.groupId = '';
            options.counted = true;
            options.takeoffId = '';
            options.takeoffItem = null;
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
