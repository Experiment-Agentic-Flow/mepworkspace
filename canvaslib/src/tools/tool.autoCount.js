var MEPCanvas = (function (self) {
 /** Autocount coordinate capture Tool
 *  To be DEPRECATED (see mode.patternSearch.js for new coordinate capture method)
 *  tool that captures the coordinates of a section of the canvas for use with the ecognition pattern search api.
 * 
 * 
 *  canvas.manager.js init calls bindToolAutoCount
 *  set self.tool.name = 'autocount' to activate
 */

    self.bindToolAutoCount = function() {
        var mouseState, rectangle, mouseStartCoord;
        var isAutoCount = function() {
            return 'autocount' === self.tool.name && self.mode.name !== self.MODES.pan;
        };
        var options = {
            groupId: '',
            groupType: 'searchBox',
            detailScaleMultiplier: null,
            workspaceId: '',
            baseStrokeDashArray: [4, 4],
            strokeWidth: 1

        };
        self.canvas.on('mouse:down',
           function (event) {

                if(event.target && event.target.groupType === 'searchBox')
                    return;

               if (isAutoCount() && event.e.button === 0) {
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

                if (isAutoCount() && mouseState === 'down') {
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
                if (isAutoCount() && event.e.button === 0) {
                    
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

                    self.callback({ name: self.CALLBACK.AutoCountAreaCallBack, type: "notify", data: { object: object } });
                    self.utils.resetActiveTool();
                }

            });

    };


    return self;
}(MEPCanvas || {}));