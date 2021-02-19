var MEPCanvas = (function (self) {
/** This mode draws crosshairs centered on the cursor that extend to the height and width of the canvas. 
 * set self.mode.name = 'crosshair' to enable
 * 
 *  todo compare performance of this implementation with the CSS version from LCC
*/

    self.bindCrosshairMode = function () {
        var horizontalLine, verticalLine;
        var isCrosshair = function () {
            return 'crosshair' === self.mode.name.toLowerCase();
        };

        self.canvas.on('mouse:move',
            function (event) {
                if (isCrosshair()) {
                    self.canvas.remove(horizontalLine);
                    self.canvas.remove(verticalLine);
                    var pointer = self.canvas.getPointer(event.e);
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
                    horizontalLine.set({ x1: -200, x2: self.canvas.width+200, y2: pointer.y, y1: pointer.y });
                    verticalLine.set({ x1: pointer.x, x2: pointer.x, y2: self.canvas.height+200, y1: -200 });
                    self.canvas.add(horizontalLine);
                    self.canvas.add(verticalLine);
                    self.canvas.requestRenderAll();

                }

            });

        self.canvas.on(self.EVENTS.toggleCrosshair, function (e) {
            self.canvas.remove(horizontalLine);
            self.canvas.remove(verticalLine);
            self.canvas.requestRenderAll();
        });

    };


    return self;
}(MEPCanvas || {}));