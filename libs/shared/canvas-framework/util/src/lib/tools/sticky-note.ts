import ActiveCanvas from "../+state/active-canvas";
import ActiveMode from "../+state/active-mode";
import ActiveTool from "../+state/active-tool";
import Constants from "../config/constants";
import ObjectFactory from "../core/object-factory";
import Utilities from "../core/utilities";

/** Sticky Note Tool
*  Tool that allows the user to enter some notes and change the font and color of said note
* 
*  canvas.manager.js init calls bindToolStickyNote
*  set self.tool.name = 'stickyNote' to activate
* 
* 
*/
export default class StickyNoteTool {

    static bindToolStickyNote() {
        var mouseState: any;
        var sticky: any;
        var mouseStartCoord: any;


        var options = {
            groupId: '',
            groupType: 'stickyNote'
        };

        var isStickyNote = function () {
            return ActiveTool.tool && 'stickyNote' === ActiveTool.tool.name && ActiveMode.mode.name !== Constants.MODES.pan;
        };

        ActiveCanvas.canvas.on('mouse:down',
            function (event) {
                if (isStickyNote()) {
                    mouseStartCoord = ActiveCanvas.canvas.getPointer(event.e);
                    mouseState = 'down';
                    ActiveCanvas.canvas.selection = false;
                    options.groupId = Utilities.generateGuid();
                    sticky = ObjectFactory.buildStickyNote(options, mouseStartCoord.y, mouseStartCoord.x, 300, 500);
                    sticky.setCoords();
                    ActiveCanvas.canvas.add(sticky);
                }
            });

        ActiveCanvas.canvas.on('mouse:up',
            function (event) {
                if (isStickyNote()) {
                    mouseState = 'up';
                    if (sticky) {
                        sticky.setCoords();
                        ActiveCanvas.canvas.fire(Constants.EVENTS.newObjectAdded, sticky);
                        Utilities.resetActiveTool();
                        ActiveCanvas.canvas.setActiveObject(sticky);
                        sticky.enterEditing();
                        sticky.selectAll();
                    }
                }
            });
    };
}