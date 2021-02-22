var MEPCanvas = (function (self) {
 /** Sticky Note Tool
 *  Tool that allows the user to enter some notes and change the font and color of said note
 * 
 *  canvas.manager.js init calls bindToolStickyNote
 *  set self.tool.name = 'stickyNote' to activate
 * 
 * 
 */
    self.bindToolStickyNote = function() {
        var mouseState, sticky, mouseStartCoord;
        //var newObject = function (args) {
        //    switch (self.tool.name) {
        //        case 'rectangle':
        //            return new fabric.Rect(args);
        //            break;
        //    }
        //};

        var options = {
            groupId: '',
            groupType: 'stickyNote'
        };

        var isStickyNote = function() {
            return self.tool && 'stickyNote' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        self.canvas.on('mouse:down',
            function(event) {
                if (isStickyNote()) {
                    mouseStartCoord = self.canvas.getPointer(event.e);
                    mouseState = 'down';
                    self.canvas.selection = false;
                    options.groupId = self.utils.generateGuid();

                    sticky = self.objects.buildStickyNote(options, mouseStartCoord.y, mouseStartCoord.x, 300, 500);


                    sticky.setCoords();
                    self.canvas.add(sticky);


                }
            });

        self.canvas.on('mouse:up',
            function(event) {
                if (isStickyNote()) {
                    mouseState = 'up';
                    if (sticky) {

                        sticky.setCoords();
                        self.canvas.fire(self.EVENTS.newObjectAdded, sticky);
                        self.utils.resetActiveTool();
                        self.canvas.setActiveObject(sticky);
                        sticky.enterEditing();
                        sticky.selectAll();
                    }
                    //self.canvas.selection = true;
                }

            });
    };


    return self;
}(MEPCanvas || {}));