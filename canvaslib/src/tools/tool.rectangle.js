var MEPCanvas = (function (self) {
 /** Rectangle Tool
 *  Draws a simple rectangle with no connecting lines, rectangle area and Perimeter are calculated and displayed
 * 
 *  canvas.manager.js init calls bindToolRectangle
 *  set self.tool.name = 'rectangle' to activate
 * 
 * Note: rectangle is saved in events.object.js onNewObjectAdded  (confusing I know) TODO: make less confusing 
 * 
 */
    self.bindToolRectangle = function() {
        var mouseState, rectangle, mouseStartCoord;

        var options = {
            groupId: '',
            groupType: 'rectangle',
            detailScaleMultiplier: null,
            workspaceId: ''
        };
        var checkedDetailScale = false;
        var isRectangle = function() {
            return self.tool && 'rectangle' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        self.canvas.on('mouse:down',
            function(event) {
                if (isRectangle()) {
                    mouseStartCoord = self.canvas.getPointer(event.e);
                    mouseState = 'down';
                    self.canvas.selection = false;
                    options.groupId = self.utils.generateGuid();
                    rectangle = self.objects.buildRectangle(options, mouseStartCoord.y, mouseStartCoord.x, 0, 0);
                    self.utils.setObjectSpecialStyle(rectangle);
                    rectangle.setCoords();
                    self.canvas.add(rectangle);

                    if (!checkedDetailScale) {
                        var detailScale = self.utils.getDetailScale(rectangle);
                        rectangle.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                        rectangle.workspaceId = detailScale.workspaceId;
                        options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                        options.workspaceId = detailScale.workspaceId;
                        checkedDetailScale = true;
                    }

                }
            });

        self.canvas.on('mouse:up',
            function(event) {
                if (isRectangle()) {
                    mouseState = 'up';
                    if (rectangle) {
                        // Remove object if mouse didn't move anywhere
                        var coords = self.canvas.getPointer(event.e);
                        if (coords.x === mouseStartCoord.x && coords.y === mouseStartCoord.y) {
                            self.canvas.remove(rectangle);
                        } else {
                            rectangle.setCoords();
                            self.canvas.fire(self.EVENTS.newObjectAdded, rectangle);
                            rectangle = null;
                            options.detailScaleMultiplier = null;
                            options.workspaceId = '';
                            checkedDetailScale = false;
                            self.canvas.remove(self.rectangleAreaText);
                            self.canvas.remove(self.rectangleLengthText);
                            self.utils.resetActiveTool();
                        }
                    }
                    //self.canvas.selection = true;
                    self.canvas.requestRenderAll();
                }

            });

        self.canvas.on('mouse:move',
            function(event) {

                if (isRectangle() && mouseState === 'down') {
                    // Resize object as mouse moves
                    var coords = self.canvas.getPointer(event.e);

                    var width = coords.x - mouseStartCoord.x;
                    var height = coords.y - mouseStartCoord.y;
                    self.canvas.remove(self.rectangleAreaText);
                    self.canvas.remove(self.rectangleLengthText);

                    var centerX, centerY;
                    if (event.e.altKey) {
                        centerX = mouseStartCoord.x;
                        centerY = mouseStartCoord.y;
                        width *= 2;
                        height *= 2;
                    } else {
                        centerX = mouseStartCoord.x + 0.5 * width;
                        centerY = mouseStartCoord.y + 0.5 * height;
                    }

                    self.calculate.rectangleDimensions(rectangle, Math.abs(width), Math.abs(height));
                    // render the dimensions text on the object
                    if (self.DRAWINGSCALE.scaleType !== 'NoScale'){
                        self.rectangleAreaText.set({ left: rectangle.left, top: rectangle.top, text: self.area + ': ' + rectangle.area + self.DRAWINGSCALE.drawingUoM.abbreviation });
                       // self.rectangleAreaText.setText('Area: ' + rectangle.area + self.DRAWINGSCALE.drawingUoM.abbreviation);
                        self.canvas.add(self.rectangleAreaText);

                        self.rectangleLengthText.set({ left: rectangle.left, top: rectangle.top + 25, text: self.perimeter + ': ' + rectangle.length + self.DRAWINGSCALE.drawingUoM.abbreviation });
                        //self.rectangleLengthText.setText('Perimeter: ' + rectangle.length + self.DRAWINGSCALE.drawingUoM.abbreviation);
                        self.canvas.add(self.rectangleLengthText);
                    }
                    rectangle.set('left', centerX).set('top', centerY);
                    rectangle.setCoords();
                    self.canvas.requestRenderAll();
                }
            });
    };


    return self;
}(MEPCanvas || {}));