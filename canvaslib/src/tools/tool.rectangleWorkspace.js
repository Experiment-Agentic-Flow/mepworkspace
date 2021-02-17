var MEPCanvas = (function (self) {
 /** Rectangle Workspace Tool
 *  Draws a simple transparent rectangle with optional label and scale 
 * 
 *  canvas.manager.js init calls bindToolRectangleWorkspace
 *  set self.tool.name = 'rectangleWorkspace' to activate
 * 
 *  Rectangle workspace is not currently being used for truest but will be used for LC.
 *  Its primary purpose is to create an area on the canvas that might have a different scale than the rest of the drawing
 * 
 * Note: rectangle workspace is saved in events.object.js onNewObjectAdded  (confusing I know) TODO: make less confusing 
 * 
 */
    self.bindToolRectangleWorkspace = function() {
        var mouseState, rectangle, mouseStartCoord;
        //var newObject = function (args) {
        //    switch (self.tool.name) {
        //        case 'rectangle':
        //            return new fabric.Rect(args);
        //            break;
        //    }
        //};

        var options = {
            groupId: '',
            groupType: 'rectangleWorkspace',
            label: 'Workspace',
            fontSize: '20'
        };

        var isRectangleWorkspace = function() {
            return self.tool && 'rectangleWorkspace' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        self.canvas.on('mouse:down',
            function(event) {
                if (isRectangleWorkspace()) {
                    mouseStartCoord = self.canvas.getPointer(event.e);
                    mouseState = 'down';
                    self.canvas.selection = false;
                    options.groupId = self.utils.generateGuid();

                    // workspaces need to be transparent so lets take the selected fill and lighten it to 10%
                    options.fill = self.utils.convertHexToRGBA(self.toolProperties.fill, 10);
                    rectangle = self.objects
                        .buildRectangleWorkspace(options, mouseStartCoord.y, mouseStartCoord.x, 0, 0);
                    //rectangle.originX = 'left';
                    //rectangle.originY = 'top';


                    rectangle.setCoords();

                    self.canvas.add(rectangle);


                }
            });

        self.canvas.on('mouse:up',
            function(event) {
                if (isRectangleWorkspace()) {
                    mouseState = 'up';
                    if (rectangle) {
                        // Remove object if mouse didn't move anywhere
                        var coords = self.canvas.getPointer(event.e);
                        if (coords.x === mouseStartCoord.x && coords.y === mouseStartCoord.y) {
                            self.canvas.remove(rectangle);
                        } else {
                            rectangle.detailScale = self.DRAWINGSCALE;
                            rectangle.setCoords();
                            self.canvas.fire(self.EVENTS.newObjectAdded, rectangle);
                            rectangle = null;
                            self.utils.resetActiveTool();
                        }
                    }
                    //self.canvas.selection = true;
                    self.canvas.requestRenderAll();
                }

            });

        self.canvas.on('mouse:move',
            function(event) {

                if (isRectangleWorkspace() && mouseState === 'down') {
                    // Resize object as mouse moves
                    var coords = self.canvas.getPointer(event.e);

                    var width = coords.x - mouseStartCoord.x;
                    var height = coords.y - mouseStartCoord.y;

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
                    rectangle.set('left', centerX).set('top', centerY);
                    rectangle.setCoords();
                    self.canvas.requestRenderAll();
                }
            });
    };


    return self;
}(MEPCanvas || {}));