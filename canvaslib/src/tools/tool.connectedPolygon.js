var MEPCanvas = (function (self) {
 /** ConnectedPolygon Tool
 *  Tool to draw a simple polygon, once polygon is created it can be dragged around but not resized.
 * 
 *  canvas.manager.js init calls bindToolConnectedPolygon
 *  set self.tool.name = 'connectedPolygon' to activate
 *  if self.tool.selectMode = true, this tool will instead select a group of objects when end run is clicked or enter key hit
 * 
 * Callbacks: 
 *          self.CALLBACK.objectsSelectedCallBack
 *          self.CALLBACK.cancelRunCallBack
 */
    self.bindToolConnectedPolygon = function () {

        var isConnectedPolygon = function () {
            return self.tool && 'connectedPolygon' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        function Point(x1, y1) {
            this.x = x1;
            this.y = y1;
        }

        var strokeDash;


        var vertex, line;
        var runStarted = false;
        var objectsToSave = [];
        var objectsToRemove = [];
        var checkedDetailScale = false;

        var startDraw = false;

        var options = {
            groupId: '',
            groupType: 'connectedPolygon',
            detailScaleMultiplier: null,
            workspaceId: ''
        };

        self.canvas.on('mouse:up',
            function (event) {

                if (isConnectedPolygon() && event.e.button === 0) {
                    if (!options.groupId) {
                        options.groupId = self.utils.generateGuid();
                    }
                    runStarted = true;
                    self.runInProgress = true;
                    var pointer = self.canvas.getPointer(event.e);
                    var points = [pointer.x, pointer.y, pointer.x, pointer.y];


                    if (!startDraw) {
                        if (self.tool.selectMode === true) {
                            strokeDash = [4, 4];
                            options.baseStroke = '#d1d1ff';
                            options.baseFill = '#d1d1ff';
                            options.baseVertexStroke = '#d1d1ff';
                        } else {
                            strokeDash = [0, 0];
                            options.opacity = 1;
                            options.baseStroke = self.toolProperties.stroke;
                            options.baseFill = self.toolProperties.fill;
                            options.baseVertexStroke = self.toolProperties.vertexStroke;
                        }
                        options.strokeDashArray = strokeDash;
                        options.stroke = options.baseVertexStroke;
                        options.baseStroke = options.baseVertexStroke;
                        line = self.objects.buildLine(options, points);

                        vertex = self.objects.buildPolyVertex(options, pointer.x, pointer.y, 5);

                        self.canvas.add(vertex);


                        if (!checkedDetailScale) {
                            var detailScale = self.utils.getDetailScale(vertex);
                            options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                            options.workspaceId = detailScale.workspaceId;
                            checkedDetailScale = true;
                        }

                        //  objectsToSave.push(vertex);
                        objectsToRemove.push(vertex);

                        self.canvas.add(line);
                        objectsToRemove.push(line);

                        self.currentRun = objectsToSave;
                    }
                }
            });

        self.canvas.on('mouse:move',
            function (event) {
                if (isConnectedPolygon()) {

                    if (!runStarted) {
                        return;
                    } else {
                        startDraw = false;
                    }
                //    self.canvas.remove(self.line1Text);
                    var pointer = self.canvas.getPointer(event.e);
                    line.set({ 'x2': pointer.x, 'y2': pointer.y })
                        .set("scaleX", self.scale)
                        .set("scaleY", self.scale);
                    if (self.DRAWINGSCALE.scaleType !== 'NoScale') {
                        var rawLength = self.calculate.lineLength(line.x1, line.y1, pointer.x, pointer.y);
                        var calcLength = 0;
                        if (options.detailScaleMultiplier) {
                            calcLength = (rawLength * options.detailScaleMultiplier);
                        } else {
                            calcLength = (rawLength * self.SCALEMULTIPLIER);
                        }

                        calcLength = Math.round(calcLength * 1e2) / 1e2;
                        var point = self.calculate.lineCenterPoint(line.x1, line.y1, pointer.x, pointer.y);


                     //   self.line1Text.set({ left: point.x, top: point.y, text: calcLength + self.DRAWINGSCALE.drawingUoM.abbreviation });
                        //self.line1Text.setText(calcLength + self.DRAWINGSCALE.drawingUoM.abbreviation);
                     //   self.canvas.add(self.line1Text);
                    }
                    line.setCoords();
                    self.canvas.requestRenderAll();
                }
            });

        self.canvas.on('key:down',
            function (e) {
                if (isConnectedPolygon() && e.which === self.HOTKEYS.Enter) {
                    endRun();
                } else if (isConnectedPolygon() && e.which === self.HOTKEYS.Escape) {
                    cancelRun();
                }
            });

        self.canvas.on(self.EVENTS.endRun,
            function (e) {
                if (isConnectedPolygon()) {
                    endRun();
                }
            });

        self.canvas.on(self.EVENTS.cancelRun,
            function (external) {
                if (isConnectedPolygon()) {
                    cancelRun(external);
                }
            });

        function endRun() {
            runStarted = false;
            self.runInProgress = false;
            self.canvas.add(line);

            //line.set({
            //    'x2': objectsToSave[0].left,
            //    'y2': objectsToSave[0].top
            //});

            line.set({
                'x2': objectsToRemove[0].left,
                'y2': objectsToRemove[0].top
            });

            line.setCoords();
            objectsToRemove.push(line);

            var polyPoints = findPoints();

            var polygon = drawPoly(polyPoints);

            polygon.objectCaching = false;
            self.canvas.add(polygon);
            polygon.setCoords();
            polygon.initialize(polygon.points);
            polygon.top += polygon.height / 2;
            polygon.left += polygon.width / 2;
            polygon.sendToBack();
            self.utils.setObjectSpecialStyle(polygon);

            //clear placeholder lines
            for (var i = 0; i < objectsToRemove.length; i++) {
                self.canvas.remove(objectsToRemove[i]);
            }
            if (self.tool.selectMode === true) {
                var selectedObjs = [];

                for (var i = 0; i < objectsToSave.length; i++) {
                    self.canvas.remove(objectsToSave[i]);
                }


                self.canvas.forEachObject(function (obj) {
                    if (obj === polygon) return;

                    if (polygon.intersectsWithObject(obj) || obj.isContainedWithinObject(polygon)) {
                        if (obj.specialType !== 'crossPoint') {
                            selectedObjs.push(obj);
                            obj.set('active', true);
                        }
                    }


                });
                self.tempObjects.push(polygon);
                self.canvas.requestRenderAll();
                //   self.objectsSelectedCallBack(selectedObjs);
                self.callback({ name: self.CALLBACK.objectsSelectedCallBack, type: "notify", data: { group: selectedObjs, isExternal: false } });

            } else {
                self.calculate.polygonPerimeter(polygon);
                self.calculate.polygonArea(polygon);
                objectsToSave.push(polygon);
                self.data.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:false, context: null});
            }

            resetToolState();
        }

        function cancelRun(external) {
            runStarted = false;
            self.runInProgress = false;

            for (var i = 0; i < objectsToRemove.length; i++) {
                self.canvas.remove(objectsToRemove[i]);
            }

            for (var i = 0; i < objectsToSave.length; i++) {
                self.canvas.remove(objectsToSave[i]);
            }
            resetToolState();
           // self.cancelRunCallBack(external);
           self.callback({ name: self.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external } });
        }

        function resetToolState() {

            objectsToSave.length = 0;
            objectsToRemove.length = 0;
            options.groupId = '';
            options.detailScaleMultiplier = null;
            options.workspaceId = '';
            checkedDetailScale = false;
       //     self.canvas.remove(self.line1Text);
            self.utils.resetActiveTool();
        }

        function findPoints() {
            var polyPoints = [];

            for (var object in objectsToRemove) {
                if (objectsToRemove.hasOwnProperty(object)) {
                    if (objectsToRemove[object].type === 'polyVertex') {
                        polyPoints.push(new Point(objectsToRemove[object].left, objectsToRemove[object].top));
                    }
                }
            }

            return polyPoints;
        }

        function drawPoly(pointArray) {

            var centerPoint = findCenter(pointArray);
            var isTemp = false;
            if (self.tool.selectMode === true) {
                strokeDash = [4, 4];
                options.opacity = 0.5;
                isTemp = true;
            } else {
                strokeDash = [0, 0];
                options.opacity = 1;
            }
            var polygon = self.objects.buildPolygon(options, centerPoint.x, centerPoint.y, pointArray);
            polygon.strokeDashArray = strokeDash;
            polygon.isTemp = isTemp;

            return polygon;
        }

        function findCenter(points) {
            var center = {
                x: 0,
                y: 0
            };

            var totalX = 0, totalY = 0;

            for (var p in points) {
                if (points.hasOwnProperty(p)) {
                    totalX += points[p].x;
                    totalY += points[p].y;
                }
            }

            center.x = totalX / points.length;
            center.y = totalY / points.length;

            return center;
        }
    };


    return self;
}(MEPCanvas || {}));