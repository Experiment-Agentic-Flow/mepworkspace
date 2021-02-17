var MEPCanvas = (function (self) {
 /** Circle Tool
 *  Draws a simple circle with no connecting lines, circle area and Perimeter are calculated and displayed
 * 
 *  canvas.manager.js init calls bindToolCircle
 *  set self.tool.name = 'circle' to activate
 * 
 * Note: circle is saved in events.object.js onNewObjectAdded  (confusing I know) TODO: make less confusing
 * 
 * Callbacks: 
 *          self.CALLBACK.calibrationCompleteCallBack
 *          self.CALLBACK.presentCalibratedScaleCallBack    
 */

    self.bindToolCircle = function() {


        var options = {
            groupId: '',
            groupType: 'circle',
            detailScaleMultiplier: null,
            workspaceId: ''
        };

        var mouseState, circle, mouseStartCoord;
        var checkedDetailScale = false;
        var isCircle = function() {
            return 'circle' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        self.canvas.on('mouse:down',
            function(event) {
                if (isCircle()) {
                    mouseStartCoord = self.canvas.getPointer(event.e);
                    mouseState = 'down';
                    options.groupId = self.utils.generateGuid();
                    self.canvas.selection = false;
                    circle = self.objects.buildCircle(options, mouseStartCoord.x, mouseStartCoord.y, null, null);
                    self.utils.setObjectSpecialStyle(circle);
                    circle.setCoords();
                    self.canvas.add(circle);

                    if (!checkedDetailScale) {
                        var detailScale = self.utils.getDetailScale(circle);
                        circle.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                        circle.workspaceId = detailScale.workspaceId;
                        options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                        options.workspaceId = detailScale.workspaceId;
                        checkedDetailScale = true;
                    }

                }
            });

        self.canvas.on('mouse:move',
            function(event) {

                if (isCircle() && mouseState === 'down') {
                    var coords = self.canvas.getPointer(event.e);
                    var radius = Math.abs(mouseStartCoord.x - coords.x);
                    self.canvas.remove(self.circleAreaText);
                    self.canvas.remove(self.circleLengthText);
                    self.calculate.circleDimensions(circle, radius);

                    // render the dimensions text on the object
                    if (self.DRAWINGSCALE.scaleType !== 'NoScale') {
                        self.circleAreaText.set({ left: circle.left, top: circle.top, text: self.area + ': ' + circle.area + self.DRAWINGSCALE.drawingUoM.abbreviation });
                      //  self.circleAreaText.setText('Area: ' + circle.area + self.DRAWINGSCALE.drawingUoM.abbreviation);
                        self.canvas.add(self.circleAreaText);

                        self.circleLengthText.set({ left: circle.left + 25, top: circle.top + 25, text: self.perimeter + ': ' + circle.length + self.DRAWINGSCALE.drawingUoM.abbreviation });
                        //self.circleLengthText.setText('Perimeter: ' + circle.length + self.DRAWINGSCALE.drawingUoM.abbreviation);
                        self.canvas.add(self.circleLengthText);
                    }
                    self.utils.setObjectSpecialStyle(circle);
                    circle.setCoords();
                    self.canvas.requestRenderAll();
                }
            });

        self.canvas.on('mouse:up',
            function(event) {
                if (isCircle()) {
                    mouseState = 'up';
                    if (circle) {
                        // Remove object if mouse didn't move anywhere
                        var coords = self.canvas.getPointer(event.e);
                        if (coords.x === mouseStartCoord.x && coords.y === mouseStartCoord.y) {
                            self.canvas.remove(circle);
                        } else {
                            circle.setCoords();
                            self.canvas.fire(self.EVENTS.newObjectAdded, circle);
                            circle = null;
                            options.groupId = '';
                            options.detailScaleMultiplier = null;
                            options.workspaceId = '';
                            checkedDetailScale = false;
                            self.canvas.remove(self.circleAreaText);
                            self.canvas.remove(self.circleLengthText);
                            self.utils.resetActiveTool();
                        }
                    }
                    //self.canvas.selection = true;

                    self.canvas.requestRenderAll();
                }

            });
    };


    return self;
}(MEPCanvas || {}));