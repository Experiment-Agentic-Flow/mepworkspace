var MEPCanvas = (function (self) {
 /** DimensionLine Tool
 *  Tool that measures between 2 points
 * 
 *  canvas.manager.js init calls bindToolDimensionLine
 *  set self.tool.name = 'dimensionLine' to activate
 *  it will use canvas scale for the measurement unless first point is placed inside a workspace with a different scale
 * 
 */

    self.bindToolDimensionLine = function() {

        var isDimensionLine = function() {
            return 'dimensionLine' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        var options = {
            groupId: '',
            groupType: 'dimensionLine',
            ordinal: 0
        };

        var runStarted = false;
        var checkedDetailScale = false;
        var line, endVertex, startVertex;
        var objectsToSave = [];

        self.canvas.on('mouse:up',
            function(event) {
                if (isDimensionLine() && event.e.button === 0) {

                    if (runStarted) {
                        runStarted = false;
                        options.groupId = '';
                        checkedDetailScale = false;
                        self.data.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:false, context: null});
                        objectsToSave.length = 0;
                        self.utils.resetActiveTool();
                        return;
                    } else {
                        runStarted = true;
                        var pointer = self.canvas.getPointer(event.e);
                        options.groupId = self.utils.generateGuid();

                        line = self.objects.buildLine(options, [pointer.x, pointer.y, pointer.x, pointer.y]);
                        var lengthText = self.decorations.drawLengthText('');
                        self.decorations.attach(line, lengthText, true);

                        options.lineEnding = 'doubleLine';
                        options.ordinal = 0;
                        startVertex = self.objects.buildAmorphousVertex(options, line.x2, line.y2, 4, null, line);
                        
                      


                        options.ordinal = 1;
                        endVertex = self.objects.buildAmorphousVertex(options, line.x1, line.y1, 4, line, null);

                        var connectionStart = [{ attach: "start", line: line, mirror:true, mirrorObj: endVertex }];                          
                        var connectionEnd = [{ attach: "end", line: line, mirror:true, mirrorObj: startVertex }];                       
                        // startVertex.relatedVertex = endVertex;
                        // startVertex.relatedVertexId = endVertex.id;
                        // endVertex.relatedVertex = startVertex;
                        // endVertex.relatedVertexId = startVertex.id;

                        self.connections.connect(
                            startVertex,
                            connectionStart
                          );

                          self.connections.connect(
                            endVertex,
                            connectionEnd
                          );


                        self.canvas.add(line);
                        self.canvas.add(startVertex);
                        self.canvas.add(endVertex);

                        objectsToSave.push(endVertex);
                        objectsToSave.push(startVertex);
                        objectsToSave.push(line);

                        if (!checkedDetailScale) {
                            var detailScale = self.utils.getDetailScale(startVertex);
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

        self.canvas.on('mouse:move',
            function(event) {
                if (isDimensionLine()) {

                    if (!runStarted) {
                        return;
                    }

                    var pointer = self.canvas.getPointer(event.e);
                    var x2, y2;

                    if ((self.polarMode && self.keys.active !== 'Control') || (!self.polarMode && self.keys.active === 'Control')) {

                        var points = self.calculate.calculatePolarAngle(line.x1, line.y1, pointer.x, pointer.y);
                        x2 = points.x2;
                        y2 = points.y2;
                    } else {
                        x2 = pointer.x;
                        y2 = pointer.y;
                    }
                    line.set({
                        'x2': x2,
                        'y2': y2,
                        "scaleX": self.scale,
                        "scaleY": self.scale
                    });

                    endVertex.set({
                        'left': x2,
                        'top': y2,
                        "scaleX": self.scale,
                        "scaleY": self.scale
                    });

                    var rawLength = self.calculate.lineLength(line.x1, line.y1, pointer.x, pointer.y);
                    var calcLength = 0;
                    if (options.detailScaleMultiplier) {
                        calcLength = (rawLength * options.detailScaleMultiplier);
                    } else {
                        calcLength = (rawLength * self.SCALEMULTIPLIER);
                    }

                    calcLength = Math.round(calcLength * 1e2) / 1e2;
                    line.rawLength = parseFloat(rawLength);
                    line.length = parseFloat(calcLength);

                    if (line.decorations) {
                        line.updateDecorations(true);
                        line.showDecorations(true);
                    }


                    var angle = self.calculate.lineAngle(line.x1, line.y1, line.x2, line.y2);
                    startVertex.angle = angle;
                    endVertex.angle = angle;
                    line.setCoords();
                    endVertex.setCoords();
                    self.canvas.requestRenderAll();
                }
            });
    };

    return self;
}(MEPCanvas || {}));