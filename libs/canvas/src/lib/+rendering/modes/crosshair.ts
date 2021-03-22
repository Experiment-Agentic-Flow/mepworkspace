import ActiveCanvas from "../+state/active-canvas";
import ActiveMode from "../+state/active-mode";
import Constants from "../config/constants";

/** This mode draws crosshairs centered on the cursor that extend to the height and width of the canvas. 
 * set Active.mode.name = 'crosshair' to enable
 * 
 *  todo compare performance of this implementation with the CSS version from LCC
*/
export default class CrosshairMode {

    static bindCrosshairMode() {
        var horizontalLine: any;
        var verticalLine: any;
        var isCrosshair = function () {
            return Constants.MODES.crosshair === ActiveMode.mode.name.toLowerCase();
        };

        ActiveCanvas.canvas.on('mouse:move',
            function (event) {
                if (isCrosshair()) {
                    ActiveCanvas.canvas.remove(horizontalLine);
                    ActiveCanvas.canvas.remove(verticalLine);
                    var pointer = ActiveCanvas.canvas.getPointer(event.e);
                    var points = [pointer.x, pointer.y, pointer.x, pointer.y];
                    if (!horizontalLine) {
                        horizontalLine = new fabric.Line(points, {
                            strokeWidth: 1,
                            fill: 'black',
                            stroke: 'black',
                            originX: 'center',
                            originY: 'center',
                            selectable: false,
                            evented: false
                        });
                    }
                    if (!verticalLine) {
                        verticalLine = new fabric.Line(points, {
                            strokeWidth: 1,
                            fill: 'black',
                            stroke: 'black',
                            originX: 'center',
                            originY: 'center',
                            selectable: false,
                            evented: false
                        });
                    }
                    var width = ActiveCanvas.canvas.width ? ActiveCanvas.canvas.width : 0;
                    var height = ActiveCanvas.canvas.height ? ActiveCanvas.canvas.height : 0;

                    horizontalLine.set({ x1: -200, x2: width + 200, y2: pointer.y, y1: pointer.y });
                    verticalLine.set({ x1: pointer.x, x2: pointer.x, y2: height + 200, y1: -200 });
                    ActiveCanvas.canvas.add(horizontalLine);
                    ActiveCanvas.canvas.add(verticalLine);
                    ActiveCanvas.canvas.requestRenderAll();

                }

            });

        ActiveCanvas.canvas.on(Constants.EVENTS.toggleCrosshair, function (e) {
            ActiveCanvas.canvas.remove(horizontalLine);
            ActiveCanvas.canvas.remove(verticalLine);
            ActiveCanvas.canvas.requestRenderAll();
        });

    };
}