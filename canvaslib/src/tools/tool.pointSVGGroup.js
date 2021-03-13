var MEPCanvas = (function(self) {
 /** SVGPointGroup Tool
 *  Creates a collection of points used to count items on the canvas
 *  Supports an optional SVG file path that will use that to render the point, otherwise it will default to a circle
 * 
 *  canvas.manager.js init calls bindToolPointSVGGroup
 *  set self.tool.name = 'pointGroup' to activate
 * 
 *  Primary use is for the Count takeoff workflow.  Each click creates a new circle the quantity of which is used to update the audit trail entry.
 * 
 *  Callbacks:
 *            self.CALLBACK.getCurrentRunCallBack
 *            self.CALLBACK.cancelRunCallBack
 *            self.CALLBACK.endRunCallBack
 * 
 */
  self.bindToolPointSVGGroup = function() {
    var isPointGroup = function() {
      return self.tool && "pointGroup" === self.tool.name && self.keys.activeCode !== 32 && self.mode.name !== self.MODES.pan;
    };

    var runStarted;
    var objectsToSave = [];
    var additionStarts = 0;
    var additionStarted = false;
    var draggedPoint = null;

    var options = {
      groupId: "",
      groupType: "pointGroup",
      ordinal: 0,
      counted: true,
      radius: 3
    };

    self.canvas.on("mouse:up", function(event) {
      if (isPointGroup() && event.e.button === 0 && !draggedPoint) {
        options.groupId = self.tool.groupId;

        if (self.tool.groupId) options.groupId = self.tool.groupId;

        if (self.tool.takeoffId !== null && self.tool.takeoffId !== "") {
          options.counted = true;
          options.takeoffId = self.tool.takeoffId;
          options.takeoffItem = self.tool.takeoffItem;
        }

        if (!options.groupId) {
          options.groupId = self.utils.generateGuid();
          self.tool.groupId = options.groupId;
        } else if (options.groupId !== "" && self.tool.isAddition && !additionStarted) {
          var group = self.selectors.getObjectGroup(options.groupId);
          group = _.sortBy(group, "ordinal");
          additionStarts = group.length;
          var lastPoint = _.last(group, 1);
          options.ordinal = lastPoint.ordinal;
          options.fill = lastPoint.fill;
          options.stroke = lastPoint.stroke;
          options.radius = lastPoint.radius;
          options.baseFill = lastPoint.baseFill;
          options.baseStroke = lastPoint.baseStroke;
          options.baseVertexStroke = lastPoint.baseVertexStroke;
          options.vertexStroke = lastPoint.stroke;
          options.strokeWidth = lastPoint.strokeWidth;
          options.takeoffId = lastPoint.takeoffId;
          options.takeoffItem = lastPoint.takeoffItem;
          options.jobId = lastPoint.jobId;
          options.jobName = lastPoint.jobName;
          self.tool.activeSymbolPath = lastPoint.svgPath;
          self.tool.svgWidth = lastPoint.width;
          self.tool.svgHeight = lastPoint.height;
          options.counted = true;

          for (var i = 0; i < group.length; i++) {
            objectsToSave.push(group[i]);
          }
          additionStarted = true;
        }
        runStarted = true;
        var pointer = self.canvas.getPointer(event.e);

        options.ordinal = options.ordinal + 1;

        var svgPath = self.tool.activeSymbolPath;
        options.svgPath = svgPath;

        if (svgPath) {
          options.width = self.tool.svgWidth ? self.tool.svgWidth : 100;
          options.height = self.tool.svgHeight ? self.tool.svgHeight : 50;

          fabric.loadSVGFromURL(svgPath, function(objects) {
            var point = self.objects.buildPathGroup(options, objects, pointer);
            self.utils.setObjectSpecialStyle(point);
            point.scaleToWidth(options.width);
            point.scaleToHeight(options.height);
            self.canvas.add(point);
            objectsToSave.push(point);
            self.currentRun = objectsToSave;
            // self.getCurrentRunCallBack();
            self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.data.serializeAllObjects(self.currentRun) } });
            self.canvas.requestRenderAll();
          });
        } else {
          options.width = 25;
          options.height = 25;
          var point = self.objects.buildCircle(options, pointer.x, pointer.y, null, null);

          self.utils.setObjectSpecialStyle(point);
          self.canvas.add(point);
          point.selectable = false;
          objectsToSave.push(point);
          self.currentRun = objectsToSave;
          // self.getCurrentRunCallBack();
          self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.data.serializeAllObjects(self.currentRun) } });
          self.canvas.requestRenderAll();
        }
      }

      draggedPoint = null;
    });

    self.canvas.on("key:down", function(e) {
      if (isPointGroup() && e.which === self.HOTKEYS.Enter) {
        if(self.runValid) endRun(true); //need to notify the outside world to end the run
      } else if (isPointGroup() && e.which === self.HOTKEYS.Escape) {
        if (objectsToSave.length > 1) {
          undo();
        } else {
          cancelRun();
        }
      }
    });

    self.canvas.on(self.EVENTS.endRun, function() {
      if (isPointGroup()) {
        endRun(false); //command to end run came from angular
      }
    });

    self.canvas.on(self.EVENTS.cancelRun, function(external) {
      if (isPointGroup()) {
        cancelRun(external);
      }
    });

    self.canvas.on("object:modified", function(e) {
      if (isPointGroup()) {
        draggedPoint = e.target;
      }
    });

    function endRun(runEndedFromCanvas) {
      if (objectsToSave.length > 0) {
        runStarted = false;
        if (runEndedFromCanvas) { //command came from canvas, need to tell the outside world to save the data
          self.data.saveObjects(objectsToSave, { isNew: true, unCount: false, notify: true, context: null, runEnded: runEndedFromCanvas });
        }
        self.callback({ name: self.CALLBACK.endRunCallBack, type: "notify", data: {} });
        resetToolState();
      } else {
        cancelRun(!runEndedFromCanvas);
      }
    }

    function undo() {
      self.canvas.remove(objectsToSave[objectsToSave.length - 1]);
      options.ordinal = options.ordinal - 1;
      objectsToSave.pop();
      self.canvas.requestRenderAll();
      self.currentRun = objectsToSave;

      self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.data.serializeAllObjects(self.currentRun) } });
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
      self.callback({ name: self.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external, groupId: options.groupId } });
      resetToolState();
    }

    function resetToolState() {
      self.tool.groupId = "";
      self.tool.takeoffId = null;
      self.tool.takeoffItem = null;
      options.groupId = "";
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
      options.radius = 3;
      additionStarts = 0;
      additionStarted = false;
      self.utils.resetActiveTool();
    }
  };

  return self;
})(MEPCanvas || {});
