var MEPCanvas = (function(self) {
    /** General mouse movement and click events
     * This function is called inside the init method in canvas.manager.js 
     * and adds listeners and handlers for the following mouse events.
     * contextmenu (right click)
     * mouse:down (left click)
     * mouse:up (left click)
     * mouse:over
     * mouse:out
     */

  self.bindCursorEvents = function() {
    
    // Right click context menu
    fabric.util.addListener(document.getElementsByClassName("upper-canvas")[0], "contextmenu", function(event) {
      if (self.mode.name === self.MODES.pan || self.mode.name === "Auto Count" || self.mode.name.toLowerCase() === "reviewondrawing" || self.canvasLock) {
        event.preventDefault();
        return;
      }

      var objectFound = false;
      var topObject = 0;
      var object = {};
      var activeRun = false;
      var runLength = 0;
      var runType = self.tool.name;
      var objects = [];
      var selObjectId = null;

      if (self.currentRun.length > 0 || self.runInProgress) {
        activeRun = true;
        runLength = self.currentRun.length;
      }

      var clickPoint = new fabric.Point(event.offsetX, event.offsetY);
      object.clickPoint = clickPoint;
      event.preventDefault();

      if(!activeRun && !self.showStaticContextMenu){
        return;
      }

      if (!activeRun) {
        self.canvas.forEachObject(function(obj) {
          if (obj.containsPoint(clickPoint)) {
            objectFound = true;
            object = obj;
            object.clickPoint = clickPoint;
            var objIndex = self.canvas.getObjects().indexOf(obj);
            if (objIndex > topObject) {
              topObject = objIndex;
              object = obj;
              object.clickPoint = clickPoint;
            }
          } else {
            object.clickPoint = clickPoint;
          }
        });


        if (objectFound && object.evented) {
          if (object.specialType === "textDecoration")
            //no context menu for length indicators.
            return;

          if (!object.selectable && self.detached)
            //no context menu if running in detached mode and object is linked
            return;

          if (object.locked && object.type !== "rectangleWorkspace") return;

          if (object.groupType) runType = object.groupType;

          selObjectId = object.id;

          if (self.groupMode) {
            objects = self.selectors.getObjectGroup(object.groupId);
            for (var item in objects) {
              if (objects.hasOwnProperty(item)) {
                objects[item].set("active", true);
              }
            }
          } else {
            object.set("active", true);
            objects.push(object);
          }
        }
      }

      //build new object for context call back that is the click point and the object group
      var contextInfo = {
        clickPoint: clickPoint,
        objects: objects,
        activeRun: activeRun,
        runType: runType,
        runLength: runLength,
        selObjectId: selObjectId
      };
      self.canvas.requestRenderAll();
      self.callback({ name: self.CALLBACK.openContextMenuCallBack, type: "notify", data: { contextInfo: contextInfo } });
      self.contextOpen = true;
    });

    //left click of object in review on drawing search results 
    self.canvas.on("mouse:down", function(event) {
      if (self.mode.name.toLowerCase() === "select" && event.e.which === 2) {
        self.canvas.selection = false;
      }

      if (self.mode.name.toLowerCase() === "reviewondrawing" && event.e.which === 1) {
        var color;
        if (event.target && event.target.fill === "rgba(255,255,0,0.4)") {
          return;
        } else if (event.target.selected === true) {
          color = "rgba(255,0,0,0.4)"; //red
          event.target.selected = false;
        } else {
          color = "rgba(0,255,0,0.4)"; //green
          event.target.selected = true;
        }
        
        self.callback({ name: self.CALLBACK.updateAnnotationReviewCallback, type: "notify", data: {target: event.target, color: color } });
      }
    });

    //clears context or active selection on mouse up
    self.canvas.on("mouse:up", function(event) {
      if (self.mode.name.toLowerCase() === "select" && event.e.which === 2) {

      }

      if (self.contextOpen && !event.e.ctrlKey) {
        self.callback({ name: self.CALLBACK.closeContextMenuCallBack, type: "notify", data: {} });
        self.contextOpen = false;
        if (self.activeSelectionGroupId) self.utils.deselectObjectsByGroup(self.activeSelectionGroupId);

        self.callback({ name: self.CALLBACK.selectionClearedCallBack, type: "notify", data: {} });
      }

      if (self.tempObjects.length > 0) {
        for (var obj in self.tempObjects) {
          if (self.tempObjects.hasOwnProperty(obj)) {
            self.canvas.remove(self.tempObjects[obj]);
          }
        }
        self.tempObjects.length = 0;

        self.callback({ name: self.CALLBACK.selectionClearedCallBack, type: "notify", data: {} });
      }
    });

    //mouse over handler for displaying specific info of object, e.g. tooltips for the canvas
    self.canvas.on("mouse:over", function(e) {
      if (!self.runInProgress) {
        var tooltipInfo = { display: false };

        if (e.target !== null && e.target.selectable) {
          self.hasTarget = true;
        } else {
          self.hasTarget = false;
        }

        if (e.target !== null && e.target.selectable && e.target.supportHover) {
          var coords = new fabric.Point(event.offsetX, event.offsetY);
          tooltipInfo = {
            object: e.target,
            coords: coords,
            display: true
          };
        }

        self.callback({ name: self.CALLBACK.displayTooltipCallBack, type: "notify", data: { tooltipInfo: tooltipInfo } });
      }
    });

    //clear tooltips
    self.canvas.on("mouse:out", function(e) {
      self.hasTarget = false;
    });
  };

  return self;
})(MEPCanvas || {});
