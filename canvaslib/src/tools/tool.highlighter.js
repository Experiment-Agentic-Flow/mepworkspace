var MEPCanvas = (function (self) {
 /** Highlighter Tool
 *  Freehand highlighting tool, remains active until enter is hit or right click end run
 * 
 *  canvas.manager.js init calls bindToolHighlighter
 *  set self.tool.name = 'highlighter' to activate
 *  it will use canvas scale for the measurement unless first point is placed inside a workspace with a different scale
 * 
 *  Callbacks:
 *            self.CALLBACK.cancelRunCallBack
 * 
 */
    self.bindToolHighlighter = function () {

        var isHighlighter = function () {
            return self.tool && 'highlighter' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        var options = {
            groupId: '',
            groupType: 'highlighter'
        };

        var runStarted = false;
        var objectsToSave = [];


        self.canvas.on('mouse:down',
            function (event) {
                if (isHighlighter()) {


                }
            });


        self.canvas.on('mouse:up',
            function (event) {
                if (isHighlighter()) {
                    if (self.canvas.isDrawingMode === true) {
                        self.canvas.isDrawingMode = false;

                    }

                }

            });

        self.canvas.on('mouse:move',
            function (event) {
                if (isHighlighter()) {
                    if (self.canvas.isDrawingMode === false) {
                        self.canvas.isDrawingMode = true;
                        var color = self.utils.convertHexToRGBA(self.toolProperties.stroke, 40);
                        self.canvas.freeDrawingBrush.color = color;
                        var width = self.toolProperties.strokeWidth < 10 ? 10 : self.toolProperties.strokeWidth;
                        self.canvas.freeDrawingBrush.width = width;
                    }

                }
            });

        self.canvas.on('path:created',
            function (event) {
                if (!isHighlighter()) {
                    return;
                }

                if (!options.groupId) {
                    options.groupId = self.utils.generateGuid();
                }

                const path = self.objects.buildHighlighterPath(event.path, options);
                objectsToSave.push(path);
                self.currentRun = objectsToSave;
              //  self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.currentRun } });
            });


        self.canvas.on('key:down',
            function (e) {
                if (isHighlighter() && e.which === self.HOTKEYS.Enter) {
                    endRun();
                } else if (isHighlighter() && e.which === self.HOTKEYS.Escape) {
                    cancelRun();
                }
            });

        self.canvas.on(self.EVENTS.endRun,
            function () {
                if (isHighlighter()) {
                    endRun();
                }
            });

        self.canvas.on(self.EVENTS.cancelRun,
            function (external) {
                if (isHighlighter()) {
                    cancelRun(external);
                }
            });

        function endRun() {

            self.data.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:false, context: null});
            resetToolState();
        }

        function cancelRun(external) {
            runStarted = false;

            for (var obj in objectsToSave) {
                if (objectsToSave.hasOwnProperty(obj)) {

                    self.canvas.remove(objectsToSave[obj]);

                }
            }
            resetToolState();
            //   self.cancelRunCallBack(external);
            self.callback({ name: self.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external } });
        }

        function resetToolState() {
            self.tool.groupId = '';
            self.tool.takeoffId = null;
            options.groupId = '';

            objectsToSave.length = 0;

            self.utils.resetActiveTool();
        }
    };

    return self;
}(MEPCanvas || {}));
