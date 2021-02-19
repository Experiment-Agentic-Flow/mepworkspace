var MEPCanvas = (function (self) {
 /** LinkedView Tool
 *  Creates a link between annotations on the same or different drawings
 * 
 *  canvas.manager.js init calls bindToolLinkedView
 *  set self.tool.name = 'linkedView' to activate
 *  This tool creates a hover status for the link point that is captured in the events.cursor.js handler
 * 
 *  Callbacks:
 *            self.CALLBACK.getCurrentRunCallBack
 *            self.CALLBACK.linkedViewInitialPointPlaced
 *            self.CALLBACK.linkedViewSecondaryPointPlaced
 *            self.CALLBACK.cancelRunCallBack
 * 
 */

    self.bindToolLinkedView = function () {
        var isLinkedView = function () {
            return self.tool && 'linkedView' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        var runStarted = false;
        var point;
        var pointList = [];
        var objectsToSave = [];
        var additionStarts = 0;
        var additionStarted = false;

        var options = {
            groupId: '',
            groupType: 'linkedView',
            ordinal: 0,
            supportHover: true
        };

        self.canvas.on('mouse:up',
            function (event) {

                if (isLinkedView() && event.e.button === 0) {
                    options.groupId = self.tool.groupId;



                    if (!options.groupId) {
                        options.groupId = self.utils.generateGuid();
                        self.tool.groupId = options.groupId;

                    }

                    runStarted = true;
                    var pointer = self.canvas.getPointer(event.e);

                    options.ordinal = options.ordinal + 1;
                    //point = self.objects.buildCircle(options, pointer.x, pointer.y, 8, null, null);

                    var svgPath = "assets/img/play2.svg";
                    options.svgPath = svgPath;


                    options.width = 384;
                    options.height = 384;

                    fabric.loadSVGFromURL(svgPath,
                        function (objects) {
                            objects[0].set({
                                fill: "#009ad9"
                            });

                            objects[1].set({
                                fill: "#009ad9"
                            });
                            point = self.objects.buildPathGroup(options, objects, pointer);
                            self.utils.setObjectSpecialStyle(point);
                            point.scaleToWidth(50);
                            point.scaleToHeight(50);

                            point.id = self.utils.generateGuid();
                            if (self.nextLinkedView) {
                                point.linkedView = self.nextLinkedView;
                            }

                            self.canvas.add(point);
                            objectsToSave.push(point);
                            self.currentRun = objectsToSave;
                            // self.getCurrentRunCallBack();
                            self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.currentRun } });
                            self.canvas.requestRenderAll();

                            endRun(point);

                        });




                    //self.utils.setObjectSpecialStyle(point);
                    //self.canvas.add(point);
                    // objectsToSave.push(point);
                    //self.currentRun = objectsToSave;
                    //self.getCurrentRunCallBack();
                    //self.canvas.renderAll();




                }
            });

        self.canvas.on('key:down',
            function (e) {
                if (isLinkedView() && e.which === self.HOTKEYS.Enter) {
                    endRun();
                } else if (isLinkedView() && e.which === self.HOTKEYS.Escape) {
                    cancelRun();
                }
            });

        self.canvas.on(self.EVENTS.endRun,
            function () {
                if (isLinkedView()) {
                    endRun();
                }
            });

        self.canvas.on(self.EVENTS.cancelRun,
            function (external) {
                if (isLinkedView()) {
                    cancelRun(external);
                }
            });

        function endRun() {
            runStarted = false;
            self.data.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:true, context: null, runEnded: true});
            if (self.nextLinkedView) {
               // var view = self.linkedViewSecondaryPointPlaced(point);
                var view = self.callback({ name: self.CALLBACK.linkedViewSecondaryPointPlaced, type: "notify", data: { point: point } });

                if (point.linkedView.revisionId === self.drawingId) {

                    var firstPoint = self.selectors.getAnnotationById(point.linkedView.targetAnnotationId);
                    firstPoint.set('linkedView', view);
                    self.canvas.requestRenderAll();


                }

                self.nextLinkedView = null;
            } else {
               self.callback({ name: self.CALLBACK.linkedViewInitialPointPlaced, type: "notify", data: { point: point } });
            }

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
            //  self.cancelRunCallBack(external);
            self.callback({ name: self.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external } });
        }

        function resetToolState() {
            self.tool.groupId = '';
            self.tool.takeoffId = null;
            options.groupId = '';
            options.counted = true;
            options.takeoffId = null;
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