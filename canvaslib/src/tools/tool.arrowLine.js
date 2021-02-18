var MEPCanvas = (function (self) {
/** Arrow Tool
 *  Simple tool to display a line with an arrow, line can be reposititoned by dragging the arrow vertex or the base circle
 * 
 *  canvas.manager.js init calls bindToolArrowLine
 *  set self.tool.name = 'arrowLine' to activate
 * configure styles by changing values of self.toolProperties in canvas.manager.js
 */

    self.bindToolArrowLine = function() {

        var isArrowline = function() {
            return 'arrowLine' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        var options = {
            groupId: '',
            groupType: 'arrow'
        };

        var runStarted = false;
        var line, arrow, circle;
        var objectsToSave = [];

        self.canvas.on('mouse:up',
            function(event) {
                if (isArrowline() && event.e.button === 0) {

                    if (runStarted) {
                        runStarted = false;
                        options.groupId = '';
                        self.data.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:false, context: null});
                        objectsToSave.length = 0;
                        self.utils.resetActiveTool();
                        return;
                    } else {
                        runStarted = true;
                        var pointer = self.canvas.getPointer(event.e);
                        options.groupId = self.utils.generateGuid();

                        line = self.objects.buildLine(options, [pointer.x, pointer.y, pointer.x, pointer.y]);
                        arrow = self.objects.buildTriangle(options, -45, 20, 20);
                        circle = self.objects.buildCircle(options, line.x2, line.y2, null, line);

                        var connectionStart = [{ attach: "start", line: line, mirror:true, mirrorObj: arrow }];
                        var connectionEnd = [{ attach: "end", line: line, mirror:true, mirrorObj: circle }];  

                        self.connections.connect(
                            circle,
                            connectionStart
                          );

                          self.connections.connect(
                            arrow,
                            connectionEnd
                          );




                        self.canvas.add(line);
                        self.canvas.add(circle);
                        self.canvas.add(arrow);



                        objectsToSave.push(arrow);
                        objectsToSave.push(circle);
                        objectsToSave.push(line);

                    }
                }
            });

        self.canvas.on('mouse:move',
            function(event) {
                if (isArrowline()) {

                    if (!runStarted) {
                        return;
                    }

                    var pointer = self.canvas.getPointer(event.e);

                    line.set({
                        'x2': pointer.x,
                        'y2': pointer.y,
                        "scaleX": self.scale,
                        "scaleY": self.scale
                    });

                    arrow.set({
                        'left': pointer.x,
                        'top': pointer.y,
                        "scaleX": self.scale,
                        "scaleY": self.scale
                    });

                    var angle = self.calculate.lineAngle(line.x1, line.y1, line.x2, line.y2);
                    arrow.angle = angle + 90;
                    arrow.setCoords();
                    line.setCoords();
                    self.canvas.requestRenderAll();
                }
            });
    };

    return self;
}(MEPCanvas || {}));