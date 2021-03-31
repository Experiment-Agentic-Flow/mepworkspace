import ActiveCanvas from "../+state/active-canvas";
import ActiveMode from "../+state/active-mode";
import ActiveRun from "../+state/active-run";
import ActiveTool from "../+state/active-tool";
import Constants from "../config/constants";
import CallbackHandler from "../core/callback-handler";
import DataSerializer from "../core/data-serializer";
import ObjectFactory from "../core/object-factory";
import Utilities from "../core/utilities";

/** Highlighter Tool
*  Freehand highlighting tool, remains active until enter is hit or right click end run
* 
*  canvas.manager.js init calls bindToolHighlighter
*  set ActiveTool.tool.name = 'highlighter' to activate
*  it will use canvas scale for the measurement unless first point is placed inside a workspace with a different scale
* 
*  Callbacks:
*            self.CALLBACK.cancelRunCallBack
* 
*/
export default class HighlighterTool {

    static bindToolHighlighter() {

        var isHighlighter = function () {
            return ActiveTool.tool && 'highlighter' === ActiveTool.tool.name && ActiveMode.mode.name !== Constants.MODES.pan;
        };

        var options = {
            groupId: '',
            groupType: 'highlighter'
        };

        var runStarted = false;
        var objectsToSave: any[] = [];


        ActiveCanvas.canvas.on('mouse:down',
            function (event) {
                if (isHighlighter()) {
                    //nothing
                }
            });


        ActiveCanvas.canvas.on('mouse:up',
            function (event) {
                if (isHighlighter()) {
                    if (ActiveCanvas.canvas.isDrawingMode === true) {
                        ActiveCanvas.canvas.isDrawingMode = false;
                    }
                }
            });

        ActiveCanvas.canvas.on('mouse:move',
            function (event) {
                if (isHighlighter()) {
                    if (ActiveCanvas.canvas.isDrawingMode === false) {
                        ActiveCanvas.canvas.isDrawingMode = true;
                        var color = Utilities.convertHexToRGBA(ActiveTool.properties.stroke, 40);
                        ActiveCanvas.canvas.freeDrawingBrush.color = color;
                        var width = ActiveTool.properties.strokeWidth < 10 ? 10 : ActiveTool.properties.strokeWidth;
                        ActiveCanvas.canvas.freeDrawingBrush.width = width;
                    }
                }
            });

        ActiveCanvas.canvas.on('path:created',
            function (event: any) {
                if (!isHighlighter()) {
                    return;
                }

                if (!options.groupId) {
                    options.groupId = Utilities.generateGuid();
                }

                const path = ObjectFactory.buildHighlighterPath(event.path, options);
                objectsToSave.push(path);
                ActiveRun.run = objectsToSave;
            });


        ActiveCanvas.canvas.on('key:down',
            function (e: any) {
                if (isHighlighter() && e.which === Constants.KEY_CODES.Enter) {
                    endRun();
                } else if (isHighlighter() && e.which === Constants.KEY_CODES.Escape) {
                    cancelRun(false);
                }
            });

        ActiveCanvas.canvas.on(Constants.EVENTS.endRun,
            function () {
                if (isHighlighter()) {
                    endRun();
                }
            });

        ActiveCanvas.canvas.on(Constants.EVENTS.cancelRun,
            function (external: any) {
                if (isHighlighter()) {
                    cancelRun(external);
                }
            });

        function endRun() {
            DataSerializer.saveObjects(objectsToSave, { isNew: true, unCount: false, notify: false, context: null });
            resetToolState();
        }

        function cancelRun(external: boolean) {
            runStarted = false;
            for (var obj in objectsToSave) {
                if (objectsToSave.hasOwnProperty(obj)) {
                    ActiveCanvas.canvas.remove(objectsToSave[obj]);
                }
            }
            resetToolState();
            CallbackHandler.invoke({ name: Constants.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external } });
        }

        function resetToolState() {
            options.groupId = '';
            objectsToSave.length = 0;
            Utilities.resetActiveTool();
        }
    };
}