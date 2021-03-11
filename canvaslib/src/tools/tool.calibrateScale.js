var MEPCanvas = (function (self) {
 /** Scale calibration Tool
 *  captures the distance in pixels between 2 points and calculates the ratio  for use by the scale setting feature
 * 
 *  canvas.manager.js init calls bindToolCalibrateScale
 *  set self.calibratingScale = true to activate
 * 
 * Callbacks: 
 *          self.CALLBACK.calibrationCompleteCallBack
 *          self.CALLBACK.presentCalibratedScaleCallBack    
 */
    self.bindToolCalibrateScale = function() {

        var line, circle, circle2;

        var temp = 0;
        var runStarted = false;
        var options = {
            groupId: '',
            groupType: 'calibrationLine',
            ordinal: 0
        };
        var lastLength = 0;


        self.canvas.on('mouse:up',
            function(o) {
                if (self.calibratingScale && o.e.button === 0) {

                    mouseDown = false;
                    //  isDown = true;
                    self.canvas.selection = false; //this prevents the selection box while dragging
                    self.selection = false;
                    var pointer = self.canvas.getPointer(o.e);

                    var points = [pointer.x, pointer.y, pointer.x, pointer.y];
                    //  startx[temp] = pointer.x;

                    
                    if (line === null || line === undefined) {
                        runStarted = true;

                        line = self.objects.buildLine(options, [pointer.x, pointer.y, pointer.x, pointer.y]);

                        var connection = [{ attach: "start", line: line }];
                        circle = self.objects.buildCircle(options, line.x1, line.y1, null, line);
                        self.connections.connect(
                            circle,
                            connection
                          );
                        self.canvas.add(circle);
                        self.canvas.add(line);
                    } else if (runStarted === true) {
                        var x2, y2;

                        if ((self.polarMode && self.keys.active !== 'Control') || (!self.polarMode && self.keys.active === 'Control')) {

                            var points = self.calculate.calculatePolarAngle(line.x1, line.y1, pointer.x, pointer.y);
                            x2 = points.x2;
                            y2 = points.y2;
                        } else {
                            x2 = pointer.x;
                            y2 = pointer.y;
                        }

                        line.set({ x2: x2, y2: y2 })
                            .set('scaleX', self.scale)
                            .set('scaleY', self.scale);
                        
                            var connections2 = [{ attach: "end", line: line }];

                        circle2 = self.objects.buildCircle(options, line.x2, line.y2, line, null);
                        self.connections.connect(
                            circle2,
                            connections2
                          );
                        runStarted = false;
                        self.canvas.add(circle2);
                        self.canvas.requestRenderAll();
                        self.canvas.fire(self.EVENTS.calculateCalibration);
                    }


                }
            });

        self.canvas.on('mouse:move',
            function(o) {

                if (self.calibratingScale) {

                    if (runStarted) {
                        var pointer = self.canvas.getPointer(o.e);

                        var x2, y2;

                        if ((self.polarMode && self.keys.active !== 'Control') || (!self.polarMode && self.keys.active === 'Control')) {

                            var points = self.calculate.calculatePolarAngle(line.x1, line.y1, pointer.x, pointer.y);
                            x2 = points.x2;
                            y2 = points.y2;
                        } else {
                            x2 = pointer.x;
                            y2 = pointer.y;
                        }
                        line.set({ x2: x2, y2: y2});


                        var rawLength = self.calculate.lineLength(line.x1, line.y1, pointer.x, pointer.y);
                        line.rawLength = parseFloat(rawLength);
                        line.setCoords();
                        self.canvas.requestRenderAll();



                    }
                }
            });

        self.canvas.on(self.EVENTS.calculateCalibration,
            function(o) {
                if (self.knownLength.value > 0 &&
                    self.knownLength.uom !== null &&
                    self.knownLength.uom !== '' && line &&
                    line.rawLength > 0) {
                    calculate();
                }

            });

        self.canvas.on(self.EVENTS.cleanupCalibration,
            function(o) {
                if (self.calibratingScale) {
                    self.canvas.remove(circle);
                    self.canvas.remove(circle2);
                    self.canvas.remove(line);
                    line = null;
                    circle = null;
                    circle2 = null;
                    options = {
                        groupId: '',
                        groupType: 'calibrationLine',
                        ordinal: 0
                    };
                    self.calibratingScale = false;
                    self.canvas.requestRenderAll();
                    self.callback({ name: self.CALLBACK.calibrationCompleteCallBack, type: "notify", data: { } });
                }
            });
         
        self.canvas.on('object:modified',
            function(o) {
                if (self.calibratingScale) {
                    if (self.knownLength.value > 0 &&
                        self.knownLength.uom !== null &&
                        self.knownLength.uom !== '' &&
                        line.rawLength > 0) {

                        var rawLength = self.calculate.lineLength(line.x1, line.y1, line.x2, line.y2);
                        line.rawLength = parseFloat(rawLength);
                        calculate();
                    }
                }
            });


        function calculate() {

            var linePixelsX = line.x1 - line.x2;
            var linePixelsY = line.y1 - line.y2;

            var lineMetersX = linePixelsX;
            var lineMetersY = linePixelsY;

            var displayUoM= null;

            if(self.uomList)
                displayUoM = self.uomList.filter(self.utils.getInUoM)[0];

            var lineLength = (lineMetersX * lineMetersX + lineMetersY * lineMetersY);
            lineLength = Math.sqrt(lineLength).toFixed(2);

            lineLength = (lineLength / self.DRAWING_DPI);
 
            if (self.knownLength.uom.isMetric) {
                lineLength = lineLength * self.CMMULTIPLIER; //comverts to dpcm
                if(self.uomList)
                    displayUoM = self.uomList.filter(self.utils.getCMUoM)[0];
            }

            var simplifiedScaleLength = (self.knownLength.value / lineLength);

            var calculatedScale = {
                screenLength: "1",
                screenUoM: self.knownLength.uom, // displayUoM,
                drawingLength: simplifiedScaleLength.toFixed(2),
                drawingUoM: self.knownLength.uom
            };


            self.canvas.requestRenderAll();


            self.callback({ name: self.CALLBACK.presentCalibratedScaleCallBack, type: "notify", data: { calculatedScale: calculatedScale } });
        }
    };


    return self;
}(MEPCanvas || {}));

