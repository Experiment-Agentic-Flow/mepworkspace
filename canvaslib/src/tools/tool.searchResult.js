var MEPCanvas = (function (self) {
 /** Search Results Tool
 *  Used to render the results of a pattern search
 *  TODO verify this is even used
 * 
 *  canvas.manager.js init calls bindToolSearchResult
 *  set self.tool.name = 'searchResults' to activate
 * 
 * 
 */
    self.bindToolSearchResult = function () {
        var isSearchResult = function () {
            return self.tool && 'searchResults' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        var runStarted = false;
        var point;
        var type = '';
        var pointList = [];
        var objectsToSave = [];
        var additionStarts = 0;
        var additionStarted = false;

        var options = {
            groupId: '',
            groupType: 'searchResults',
            ordinal: 0,
            counted: true
        };

        self.canvas.on('mouse:up',
            function (event) {

                if (isSearchResult() && event.e.button === 0) {
                    options.groupId = self.tool.groupId;

                    if (options.groupId !== '' && self.tool.isAddition && !additionStarted) {
                        var group = self.selectors.getObjectGroup(options.groupId);
                        group = _.sortBy(group, 'ordinal');
                        additionStarts = group.length;
                        var lastPoint = _.last(group, 1);
                        options.ordinal = lastPoint.ordinal;
                        options.fill = lastPoint.fill;
                        options.stroke = lastPoint.stroke;
                        options.baseFill = lastPoint.baseFill;
                        options.baseStroke = lastPoint.baseStroke;
                        options.strokeWidth = lastPoint.strokeWidth;
                        options.baseVertexStroke = lastPoint.baseVertexStroke;
                        options.vertexStroke = lastPoint.stroke;
                        options.jobId = lastPoint.jobId;
                        options.jobName = lastPoint.jobName;
                        type = lastPoint.type;
                        if (type === 'circle') {
                            options.radius = lastPoint.radius;
                        } else {
                            options.width = lastPoint.width;
                            options.height = lastPoint.height;
                        }

                        options.takeoffId = lastPoint.takeoffId;
                        options.takeoffItem = lastPoint.takeoffItem;

                        //   if (options.takeoffId) {
                        options.counted = true;
                        //  }
                        for (var i = 0; i < group.length; i++) {
                            objectsToSave.push(group[i]);
                        }

                        additionStarted = true;
                    }
                    runStarted = true;
                    var pointer = self.canvas.getPointer(event.e);

                    options.ordinal = options.ordinal + 1;

                    if (type === 'circle') {
                        point = self.objects.buildCircle(options, pointer.x, pointer.y, null, null);
                    } else {
                        point = self.objects.buildRectangle(options, pointer.y, pointer.x, options.width, options.height);
                    }


                    pointList.push(point);
                    self.utils.setObjectSpecialStyle(point);
                    self.canvas.add(point);
                    objectsToSave.push(point);
                    self.currentRun = objectsToSave;
                    // self.getCurrentRunCallBack();
                    self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.currentRun } });
                }
            });

        self.canvas.on('key:down',
            function (e) {
                if (isSearchResult() && e.which === self.HOTKEYS.Enter) {
                    endRun();
                } else if (isSearchResult() && e.which === self.HOTKEYS.Escape) {
                    cancelRun();
                }
            });

        self.canvas.on(self.EVENTS.endRun,
            function () {
                if (isSearchResult()) {
                    endRun();
                }
            });

        self.canvas.on(self.EVENTS.cancelRun,
            function (external) {
                if (isSearchResult()) {
                    cancelRun(external);
                }
            });

        function endRun() {
            runStarted = false;
            self.data.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:true, context: null, runEnded: true});
            resetToolState();
        }

        function cancelRun(external) {
            runStarted = false;

            for (var obj in objectsToSave) {
                if (objectsToSave.hasOwnProperty(obj)) {
                    if (self.tool.isAddition && obj < additionStarts) {
                        //if addition dont erase the last vertex
                    } else {
                        self.canvas.remove(objectsToSave[obj]);
                    }
                }
            }
            resetToolState();
            //   self.cancelRunCallBack(external);
            self.callback({ name: self.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external } });
        }

        function resetToolState() {
            self.tool.groupId = '';
            self.tool.takeoffId = null;
            self.tool.takeoffItem = null;
            options.groupId = '';
            options.counted = true;
            options.takeoffId = null;
            options.takeoffItem = null;
            objectsToSave.length = 0;
            options.ordinal = 0;
            options.fill = undefined;
            options.baseFill = undefined;
            options.baseStroke = undefined;
            options.baseVertexStroke = undefined;
            options.stroke = undefined;
            options.vertexStroke = undefined;
            additionStarts = 0;
            additionStarted = false;
            self.utils.resetActiveTool();
        }
    };


    return self;
}(MEPCanvas || {}));