var MEPCanvas = (function(self) {
  /** Special handlers for canvas object events
   * Fabric fires these events internally and we tap into them to provide specific MEP features
   * Extends the following events
   *    object:moving
   *    object:modified
   *    key:down
   *    object:added
   *    selection:updated
   *    selection:cleared
   *    selection:created
   */
  

  self.bindObjectEvents = function() {
    self.canvas.on(self.EVENTS.newObjectAdded, onNewObjectAdded);
    self.canvas.on("object:moving", onObjectMoving);
    self.canvas.on("object:modified", onObjectModified);
    self.canvas.on("key:down", onKeyDown);
    self.canvas.on("object:added", onObjectAdded);
    self.canvas.on("selection:updated", onObjectSelected);
    self.canvas.on("selection:cleared", selectionCleared);
    self.canvas.on("selection:created", onObjectSelected);

    function onNewObjectAdded(object) {
      self.data.saveObject(object, {isNew: true, unCount: false, notify:true, context: null});
      self.canvas.remove(self.rectangleAreaText);
      self.canvas.remove(self.rectangleLengthText);
      self.canvas.remove(self.circleAreaText);
      self.canvas.remove(self.circleLengthText);
    }

    // object modified; fired after drag event
    function onObjectModified(event) {
      if (self.mode.name === self.MODES.pan || self.mode.name === "Auto Count") {
        return;
      }

      self.processEvent.added = true;
      var unCount = false;
      if (event.target.id === undefined) {
        return;
      }
      self.canvas.remove(self.rectangleAreaText);
      self.canvas.remove(self.rectangleLengthText);
      self.canvas.remove(self.circleAreaText);
      self.canvas.remove(self.circleLengthText);

      if (event.target.type === "rect" || event.target.type === "rectangleWorkspace") {
        event.target.resizeToScale();
        var newDimensions = self.calculate.rectanglePerimeterAndArea(event.target.width, event.target.height, event.target.detailScaleMultiplier);

        event.target
          .set("rawLength", newDimensions.rawLength)
          .set("length", newDimensions.calcLength)
          .set("area", newDimensions.area);
      }

      if (event.target.type === "circle") {
        event.target.resizeToScale();
        self.calculate.circleDimensions(event.target, event.target.radius);
      }

      if (event.target.type === "polygon") {
        event.target.resizeToScale();
        self.calculate.polygonArea(event.target);
        self.calculate.polygonPerimeter(event.target);
      }
      if (event.target.groupType !== "calibrationLine") {
        if (event.target.groupType === "connectedPolygon" || event.target.groupType === "connectedLine" || event.target.groupType === "dimensionLine" || event.target.groupType === "pointGroup" || event.target.groupType === "arrow") {
          self.data.saveGroupByObject(event.target, {isNew: false, unCount: unCount, notify:true, context: null, runEnded: false});
        } else {
          self.data.saveObject(event.target, {isNew: false, unCount: unCount, notify:true, context: null});
        }
      }
      var objects = self.selectors.getObjectGroup(event.target.groupId);

      self.callback({ name: self.CALLBACK.objectsSelectedCallBack, type: "notify", data: { group: objects, isExternal: false } });
    }

    // delete object via keypress (del)
    function onKeyDown(event) {
      var active = self.selectors.getActiveObject();
      var object = active[0];
      var delAll = false;
      if (object) {
        switch (event.which) {
          case self.HOTKEYS.Delete:
            if (self.notifyOnDelete){
              self.callback({ name: self.CALLBACK.deleteAnnotationCallBack, type: "notify", data: object });
              break;
            }
            
            if (event.shiftKey) {
              delAll = true;
            }
            self.data.deleteObject(object, {removeGroup:delAll, hardDelete: true});
            break;
        }
      }
    }

    //object added to canvas
    function onObjectAdded(e) {
      if (self.processEvent.added) {
        self.utils.setObjectSelectionBehavior(e.target);

        if (e.target.apprentice !== undefined) {
          if (e.target.apprentice === true) {
            self.utils.setObjectSpecialStyle(e.target);
          }
        }

        if (e.target.counted !== undefined) {
          //these are decorative annotations, not takeoff, so they'll never be counted
          if (e.target.type !== "stickyNote" && e.target.type !== "path") {
            if (e.target.counted === false) {
              self.utils.setObjectSpecialStyle(e.target);
            }
          }
        }

        // first pass user annotation restrictions if user ids don't match the annotation or the user is not an admin disable all interaction
        if (e.target.userId !== undefined) {
          if (e.target.userId !== self.activeUser.id && self.activeUser.admin !== true) {
            e.target.selectable = false;
            e.target.disableUpdate = true;
          }
        }
      }
    }

    //object selected
    function onObjectSelected(e) {
      var selObject = e.target;
      var clickPoint;
      if (!selObject.type) {
        //nothing selected or group selection created
        return;
      }

      if (self.activeSelectionGroupId && self.activeSelectionGroupId !== selObject.groupId) self.utils.deselectObjectsByGroup(self.activeSelectionGroupId);
      else if (self.activeSelectionGroupId === selObject.groupId) {
        return;
      }

      var toggleCount = false;
      if (self.processEvent.select) {
        if (self.mode.name === self.MODES.pan || self.mode.name === "Auto Count") {
          return;
        }
        if (e.e !== undefined) {
          if (self.keys.active && self.keybindings["uncount"] && self.keys.active.toUpperCase() === self.keybindings["uncount"].toUpperCase()) {
            toggleCount = true;
          }
        }

        if (selObject.type === "text") {
          return;
        }

        if (selObject.oCoords) {
          var x = (selObject.oCoords.tl.x + selObject.oCoords.tr.x) / 2;
          var y = selObject.oCoords.tl.y;
          clickPoint = new fabric.Point(x, y);
        } else {
          clickPoint = new fabric.Point(e.e.offsetX, e.e.offsetY);
        }

        if (self.tool.name === "") {
          if (toggleCount) {
            selObject.counted = !selObject.counted;
            self.utils.setObjectSpecialStyle(selObject);
            self.data.saveGroupByObject(selObject, {isNew: false, unCount: false, notify:true, context: null, runEnded: false});
          }
          var group = null;
          if (self.groupMode === true) {
            var groupId = "";
            if (selObject.groupId === undefined) {
              if (selObject._objects && selObject._objects.length > 0) {
                groupId = selObject._objects[0].groupId;
              }
            } else {
              groupId = selObject.groupId;
            }

            group = self.utils.selectObjectsByGroup(groupId);
          }

          if (group) {
            self.callback({ name: self.CALLBACK.objectsSelectedCallBack, type: "notify", data: { group: group, targetObject: selObject, isExternal: false, clickPoint: clickPoint } });
          } else {
            self.callback({ name: self.CALLBACK.objectsSelectedCallBack, type: "notify", data: { group: [selObject], targetObject: selObject, isExternal: false, clickPoint: clickPoint } });
          }
        }
      }
    }

    // active multiple object selection cleared
    function selectionCleared(e) {
      if (self.processEvent.select) {
        if (self.activeSelectionGroupId) self.utils.deselectObjectsByGroup(self.activeSelectionGroupId);

        self.callback({ name: self.CALLBACK.selectionClearedCallBack, type: "notify", data: {} });
      }
    }

    //object being moved via cursor  updates connections and decorations
    function onObjectMoving(e) {
      if (self.processEvent.moving) {
        if (self.mode.name === self.MODES.pan || self.mode.name === "Auto Count" || self.tool.name !== "") {
          return;
        }
        self.processEvent.added = false;

        var p = e.target;

        if (p.line1 && p.line1.decorations) p.line1.showDecorations(false);

        if (p.line2 && p.line2.decorations) p.line2.showDecorations(false);

        if (p.decorations) p.showDecorations(false);

        if (p.type === "circle" && p.decorations) {
          p.updateDecorations();
          p.showDecorations(true);
        }

        if ((p.type === "circle" || p.type === "triangle" || p.type === "amorphousVertex") && p.connections) {
          p.updateConnections();
        }

        var angle;

        if (p.type === "circle" && p.arrow !== undefined && p.line2 !== undefined) {
          angle = self.calculate.lineAngle(p.line2.x1, p.line2.y1, p.line2.x2, p.line2.y2);
          p.arrow.angle = angle + 90;
        }
      }
    }
  };

  return self;
})(MEPCanvas || {});
