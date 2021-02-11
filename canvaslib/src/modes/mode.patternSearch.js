var MEPCanvas = (function (self) {
/** Puts the canvas in pattern search capture mode
 *  changes click and drag behavior to draw a dotted line rectangle around an area to search and 
 *  mouse up sends the coordinates to the self.CALLBACK.patternSearchAreaCallBack callback
 *  
*/
    self.bindModePatternSearch = function() {
        var mouseState, rectangle, mouseStartCoord;
        var isPatternSearch = function() {
            return 'Auto Count' === self.mode.name;
        };
        var options = {
            groupId: '',
            groupType: 'searchBox',
            detailScaleMultiplier: null,
            workspaceId: '',
            baseStrokeDashArray: [4, 4],
            strokeWidth: 2

        };
        self.canvas.on('mouse:down',
           function (event) {
               if (isPatternSearch() && event.button !== 2) {
                   self.canvas.remove(rectangle);
                   mouseStartCoord = self.canvas.getPointer(event.e);
                   mouseState = 'down';
                   self.canvas.selection = false;
                   options.groupId = self.utils.generateGuid();
                   rectangle = self.objects.buildRectangle(options, mouseStartCoord.y, mouseStartCoord.x, 0, 0);
                   self.utils.setObjectSpecialStyle(rectangle);
                   rectangle.setCoords();
                   self.canvas.add(rectangle);               
               }
           });

        self.canvas.on('mouse:move',
            function (event) {

                if (isPatternSearch() && mouseState === 'down') {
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

        self.canvas.on('mouse:up',
            function (event) {
                if (isPatternSearch() && event.button !== 2) {
                    self.clearSelection();
                    
                    var objectFound = false;
                    var object = {};
                    var clickPoint = new fabric.Point(event.e.offsetX, event.e.offsetY);
                    object.clickPoint = clickPoint;

                    mouseState = 'up';
                    self.canvas.forEachObject(function(obj) {
                        if (!objectFound && obj.containsPoint(clickPoint)) {
                            objectFound = true;
                            object = obj;
                            object.clickPoint = clickPoint;
                        } else {
                            object.clickPoint = clickPoint;
                        }
                    });
                    
                    if (object.type === 'rectangleWorkspace') {
                        object.width = object.width * object.scaleX;
                        object.height = object.height * object.scaleY;
                        self.calculate.rectangleDimensions(object, Math.abs(object.width), Math.abs(object.height)); 
                    }

                    self.callback({ name: self.CALLBACK.patternSearchAreaCallBack, type: "notify", data: { object: object } });

                }

            });

    };


    return self;
}(MEPCanvas || {}));