var MEPCanvas = (function(self) {
  /** Common Utility Functions  
   * self.utils.
   *            lockObjectsMovement
   *            unlockObjectsMovement
   *            toggleObjectsMovement
   *            setObjectsSelectionBehavior
   *            setObjectSelectionBehavior
   *            selectObjectsByGroup
   *            deselectObjectsByGroup
   *            selectObjectsByTakeoff
   *            getDetailScale
   *            getObjectsWorkspace
   *            resetActiveTool
   *            setHoverCursor
   *            setCursors
   *            generateGuid
   *            drawShadow
   *            convertHexToRGBA
   *            shadeColor
   *            setObjectSpecialStyle
   *            isObjectTakeoffType
   *            getObjectGroupCounts
   *            getCMUoM
   *            getInUoM
   *            getFtUoM
   *            getMUoM
   *            isDisconnectedGroupValid
   *            canObjectBeDeleted
   *            destroyObject
   *            clearCanvasTextObjects
   *            isCanvasEmpty
   *            deleteLineConnections
   *            connectLineByOrdinal
   *            cloneObjects
  */
  self.utils = {
    /**
     * Lock object movement
     * @param {objects} the objects to lock.
     */
    lockObjectsMovement: function(objects) {
      self.utils.toggleObjectsMovement(objects, true);
    },

    /**
     * Unlock object movement
     * @param {objects} the objects to lock.
     */
    unlockObjectsMovement: function(objects) {
      self.utils.toggleObjectsMovement(objects, false);
    },

    /**
     * Toggle object movement
     * @param {objects} the objects to lock.
     * @param {lock} the lock state bool.
     */
    toggleObjectsMovement: function(objects, lock) {
      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          objects[obj].lockMovementX = lock;
          objects[obj].lockMovementY = lock;
        }
      }
    },

    /**
     * Helper function to set a group of objects selection behavior
     * @param {objects} the objects to define selection behavior of.
     */
    setObjectsSelectionBehavior: function(objects) {
      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          self.utils.setObjectSelectionBehavior(objects[obj]);
        }
      }
    },

    /**
     * Sets the behavior of an object when it's selected, controls selection border style, selectable state and how much of the object can be modified.
     * @param {objects} the object to configure.
     */
    setObjectSelectionBehavior: function(object) {
      object.perPixelTargetFind = true;
      object.hasControls = object.hasBorders = true;

      // if (object.locked) object.selectable = false;
      // else object.selectable = true;

      object.selectable = true;

      if (object.specialType === "crossPoint" || object.specialType) object.selectable = false;

      var selectStyle = self.SELECT_STYLE.unlinked;

      if (object.takeoffId) {
        selectStyle = self.SELECT_STYLE.linked;
      }
      if (object.apprentice) {
        selectStyle = self.SELECT_STYLE.apprentice;
      }

      object.set({
        borderColor: selectStyle.border,
        cornerColor: selectStyle.corner,
        cornerSize: selectStyle.cornerSize,
        borderScaleFactor: selectStyle.borderScaleFactor,
        transparentCorners: false,
        padding: selectStyle.padding,
        borderDashArray: selectStyle.borderDashArray
      });

      switch (object.type) {
        case "circle":
        case "amorphousVertex":
        case "rect":
          if (object.groupType !== "connectedLine" && object.groupType !== "dimensionLine" && object.groupType !== "pointGroup" && object.groupType !== "searchResults") {
            object.hasControls = object.hasBorders = true;
            object.lockScalingX = false;
            object.lockScalingY = false;
          } else {
            object.hasControls = object.hasBorders = false;
            object.lockRotation = true;
            object.lockScalingX = true;
            object.lockScalingY = true;
            object.hasRotatingPoint = false;
          }
          break;
        case "group":
          object.hasControls = object.hasBorders = true;
          object.perPixelTargetFind = false;
          object.lockScalingX = false;
          object.lockScalingY = false;
          break;
        case "triangle":
        case "polyVertex":
          object.hasControls = false;
          object.lockRotation = true;
          object.lockScalingX = true;
          object.lockScalingY = true;
          object.hasRotatingPoint = false;
          break;
        case "line":
          object.lockRotation = true;
          object.lockScalingX = true;
          object.lockScalingY = true;
          object.hasRotatingPoint = false;
          object.lockMovementY = object.lockMovementX = true;
          object.hasControls = object.hasBorders = false;
          object.perPixelTargetFind = true; //this could be problematic
          break;
        case "rectangleWorkspace":
        case "stickyNote":
          object.hasControls = object.hasBorders = true;
          break;
        case "polygon":
          object.hasControls = object.hasBorders = true;
          object.hasRotatingPoint = true;
          object.lockScalingX = true;
          object.lockScalingY = true;
          object.lockRotation = false;
          break;
        default:
          object.hasControls = object.hasBorders = false;
          break;
      }
      if (object.reviewCircle) {
        object.lockMovementY = object.lockMovementX = true;
        object.selectable = false;
      }

      if (object.type === "polygon") {
        object.objectCaching = false;
      }

      if (object.type === "circle" && object.groupType === "arrow") {
        object.lockRotation = true;
        object.lockScalingX = true;
        object.lockScalingY = true;
        object.hasRotatingPoint = false;
        object.hasControls = false;
      }
    },

    /**
     * Selects a group of objects by id, setting them active, displaying shadows and decorations
     * @param {groupId} id.
     */
    selectObjectsByGroup: function(groupId) {
      if (groupId) {
        var group = self.selectors.getObjectGroup(groupId.toLowerCase());
        self.activeSelectionGroupId = groupId;

        for (var item in group) {
          if (group.hasOwnProperty(item)) {
            group[item].set("active", true);

            var showDecorations = false;
            var containsAdder = group[item].type === "circle" && group[item].adder && group[item].adder !== 0;
            var containsElevation = group[item].type === "circle" && group[item].elevation && group[item].elevation !== 0 && group[item].decorations && group[item].decorations.length > 0;

            if (group[item].type === "line" || containsAdder) {
              if (!group[item].decorations) {
                var lengthText = self.decorations.drawLengthText(group[item].length + self.DRAWINGSCALE.drawingUoM.abbreviation, { groupType: group[item].groupType });
                var persist = group[item].groupType === "dimensionLine" || containsAdder;

                self.decorations.attach(group[item], lengthText, persist);
              }
              showDecorations = true;
            } else if (containsElevation) {
              showDecorations = true;
            }

            if (showDecorations) {
              group[item].updateDecorations();
              group[item].visibleDecorations = true;
              group[item].showDecorations(true);
            }

            group[item].set('shadow', new fabric.Shadow(self.utils.drawShadow(self.SELECT_SHADOW)));
          }
        }
        return group;
      }
    },

    /**
     * Clears selected objects by groupId
     * @param {groupId} id.
     */
    deselectObjectsByGroup: function(groupId) {
      if (groupId) {
        var group = self.selectors.getObjectGroup(groupId.toLowerCase());
        self.activeSelectionGroupId = null;
        for (var item in group) {
          if (group.hasOwnProperty(item)) {
            if (group[item].decorations) {
              group[item].showDecorations(false);
            }
            if ((group[item].counted && group[item].takeoffId) || !self.utils.isObjectTakeoffType(group[item])) group[item].set('shadow', null);
            else if (self.renderShadows) group[item].set('shadow', new fabric.Shadow(self.utils.drawShadow(self.UNLINKED_SHADOW)));
            else group[item].set('shadow', null);
          }
        }
        return group;
      }
    },

    selectObjectsByTakeoff: function(takeoffId) {
      var group = self.selectors.getObjectsByTakeoffId(takeoffId);

      for (var item in group) {
        if (group.hasOwnProperty(item)) {
          self.utils.selectObjectsByGroup(group[0].groupId);
        }
      }
      return group;
    },

    getDetailScale: function(object) {
      var detailScale = {
        detailScaleMultiplier: null,
        workspaceId: ""
      };
      var workspaces = self.canvas.getObjects("rectangleWorkspace");

      for (var space in workspaces) {
        if (workspaces.hasOwnProperty(space)) {
          if (workspaces[space].intersectsWithObject(object) || object.isContainedWithinObject(workspaces[space])) {
            if (workspaces[space].detailScale) {
              if (workspaces[space].detailScale.screenUoM) {
                detailScale.detailScaleMultiplier = self.calculate.scaleMultiplier(workspaces[space].detailScale);
                detailScale.workspaceId = workspaces[space].id;
              }
            }
          }
        }
      }

      return detailScale;
    },

    getObjectsWorkspace: function(object) {
      // add different types when we support them
      // TODO add support for hover cursor
      var newWorkspaceId = "";
      var detailScaleMultiplier = {};
      var workspaces = self.canvas.getObjects("rectangleWorkspace");
      for (var space in workspaces) {
        if (workspaces.hasOwnProperty(space)) {
          if (workspaces[space].intersectsWithObject(object) || object.isContainedWithinObject(workspaces[space])) {
            newWorkspaceId = workspaces[space].id;
            if (workspaces[space].detailScale !== undefined) {
              if (workspaces[space].detailScale.screenUoM) {
                detailScaleMultiplier = self.calculate.scaleMultiplier(workspaces[space].detailScale);
              }
            }
          }
        }
      }

      if (object.workspaceId !== newWorkspaceId) {
        object.workspaceId = newWorkspaceId;
        object.detailScaleMultiplier = detailScaleMultiplier;
      }

      if (!object.workspaceId) {
        object.workspaceId = "";
        object.detailScaleMultiplier = null;
      }
    },

    resetActiveTool: function() {
      self.tool = {
        name: "",
        selectMode: false,
        groupMode: true
      };
      self.canvas.defaultCursor = "grab";
      self.canvas.hoverCursor = "move";
      self.runInProgress = false;

      if (self.canvas.isDrawingMode === true) {
        self.canvas.isDrawingMode = false;
      }
      self.enableAll();
      self.callback({ name: self.CALLBACK.toolChangedCallBack, type: "notify", data: { tool: self.tool, activeToolId: null } });
    },

    /**
     * set hover cursor for each controls of canvas;
     * @param tool - the 'tool' property from tools of the toolbar; if the 'tool' param is null or undefine then the value of hoverCursor property for each control
     * of canvas is the value of hoverCursor canvas property
     */
    setHoverCursor: function(tool) {
      var objects = self.canvas.getObjects();
      var hoverCursor = tool && tool.hoverCursor ? tool.hoverCursor : self.canvas.hoverCursor;

      for (var i = 0; i < objects.length; i++) {
        objects[i].hoverCursor = hoverCursor;
      }

      self.canvas.requestRenderAll();
    },

    setCursors: function(canvas, hover){
      self.canvas.defaultCursor = canvas;
      self.canvas.hoverCursor = hover;
    },

    generateGuid: function() {
      var d = new Date().getTime();
      var uuid = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function(c) {
        var r = (d + Math.random() * 16) % 16 | 0;
        d = Math.floor(d / 16);
        return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
      });
      return uuid;
    },

    drawShadow: function(options) {
      return {
        color: options.color || "rgba(0,0,0,0.8)",
        blur: options.blur,
        offsetX: options.offsetX,
        offsetY: options.offsetY,
        affectStroke: options.affectStroke
      };
    },

    convertHexToRGBA: function(hex, opacity) {
      if (hex.length > 7) return hex;

      hex = hex.replace("#", "");
      var r = parseInt(hex.substring(0, 2), 16);
      var g = parseInt(hex.substring(2, 4), 16);
      var b = parseInt(hex.substring(4, 6), 16);

      var result = "rgba(" + r + "," + g + "," + b + "," + opacity / 100 + ")";
      return result;
    },

    shadeColor: function(color, percent) {
      var f = parseInt(color.slice(1), 16),
        t = percent < 0 ? 0 : 255,
        p = percent < 0 ? percent * -1 : percent,
        R = f >> 16,
        G = (f >> 8) & 0x00ff,
        B = f & 0x0000ff;
      return "#" + (0x1000000 + (Math.round((t - R) * p) + R) * 0x10000 + (Math.round((t - G) * p) + G) * 0x100 + (Math.round((t - B) * p) + B)).toString(16).slice(1);
    },

    setObjectSpecialStyle: function(object) {
      //TODO rethink this for supporting apps with different style reqs
      //inject style rules with canvas config?
      //Rules
      //Objects can be takeoff or not takeoff
      //takeoff = full color no shadow
      //no changing dashed line appearence
      //non takeoff = semi transparent with shadow
      //disconnected behavior is the same for both using the counted property.
      //disconnected style is 1% visibility on the line and 5% on the circle
      //shadows are still displayed via self.renderShadow

      if (object.type === "text") return;

      var objectStyles = readObjectStyles(object);

      if (self.renderShadows && objectStyles.isTakeoff && objectStyles.counted && !objectStyles.linked) object.set('shadow', new fabric.Shadow(self.utils.drawShadow(self.UNLINKED_SHADOW)));
      else object.set('shadow', null);

      //takeoff
      if (objectStyles.isTakeoff && !objectStyles.counted) {
        //disconnected (uncounted) takeoff object
        objectStyles.stroke = self.utils.convertHexToRGBA(objectStyles.stroke, 1);
        objectStyles.fill = self.utils.convertHexToRGBA(objectStyles.fill, 10);
      } else if (objectStyles.isTakeoff && !objectStyles.linked) {
        //unlinked takeoff object
        objectStyles.stroke = self.utils.convertHexToRGBA(objectStyles.stroke, 40);
        objectStyles.fill = self.utils.convertHexToRGBA(objectStyles.fill, 40);
      }

      // non take off objects
      if (!objectStyles.isTakeoff && ((object.groupType !== "arrow" && object.type === "circle") || object.type === "rectangleWorkspace" || object.type === "rect" || object.type === "polygon" || object.groupType === "searchBox")) {
        objectStyles.fill = self.utils.convertHexToRGBA(objectStyles.fill, 10);
      }

      object.set({
        stroke: object.type === "amorphousVertex" ? objectStyles.vertexStroke : objectStyles.stroke,
        fill: objectStyles.fill,
        strokeDashArray: objectStyles.strokeDashArray
      });

      function readObjectStyles(object) {
        var objectStyles = {
          stroke: "#000000",
          vertexStroke: "#000000",
          fill: "#000000",
          strokeDashArray: null,
          isTakeoff: false,
          linked: false,
          counted: false
        };

        // fall back support for old objects
        // if old object does not have base properties just use the existing one
        objectStyles.stroke = object.stroke ? object.stroke : objectStyles.stroke;
        objectStyles.vertexStroke = object.stroke ? object.stroke : objectStyles.stroke;
        objectStyles.fill = object.fill ? object.fill : objectStyles.fill;
        objectStyles.strokeDashArray = object.strokeDashArray ? object.strokeDashArray : objectStyles.strokeDashArray;

        if (object.groupType === "highlighter") {
          objectStyles.fill = null;
        }

        if (object.baseStroke) {
          objectStyles.stroke = object.baseStroke;
        }
        if (object.baseFill) {
          objectStyles.fill = object.baseFill;
        }
        if (object.baseStrokeDashArray) {
          objectStyles.strokeDashArray = object.baseStrokeDashArray;
        }

        if (object.baseVertexStroke) {
          objectStyles.vertexStroke = object.baseVertexStroke;
        }

        if (object.type === "circle") {
          objectStyles.stroke = object.baseVertexStroke; // circles can be different colors
        }

        if (object.type === "path-group") {
        }

        if (object.type === "circle" && (object.groupType === "connectedLine" || object.radius < 15)) {
          objectStyles.strokeDashArray = null;
        }

        if (object.takeoffId) objectStyles.linked = true;

        objectStyles.counted = object.counted;

        objectStyles.isTakeoff = self.utils.isObjectTakeoffType(object);

        return objectStyles;
      }
    },

    isObjectTakeoffType: function(object) {
      switch (object.groupType) {
        case "connectedLine":
        case "pointGroup":
        case "searchResults":
          return true;
        case "arrow":
        case "rectangle":
        case "circle":
        case "connectedPolygon":
          return false;
        default:
          return false;
      }
    },

    getObjectGroupCounts: function(group) {
      var count = 0;
      var countedCount = 0;
      var length = 0;
      var countedLength = 0;
      var segments = 0;
      var countedSegments = 0;
      var hasAdders = false;
      var selAdderValue = 0;
      var adderCounts = {};
      group = _.sortBy(group, "ordinal"); //always count groups in an ordinal order
      for (var obj in group) {
        if (group.hasOwnProperty(obj)) {
          let thisObject = group[obj];
          let hasLength = thisObject.length && thisObject.length > 0;
          let addCountedLength = hasLength && thisObject.groupType !== "pointGroup";

          if (thisObject.groupType === "connectedLine" && !thisObject.type.endsWith("line")) {
            addCountedLength = false;
          }

          if (addCountedLength) {
            length += thisObject.length;
            countedLength += thisObject.length;
          }

          if (!thisObject.elevation) {
            thisObject.elevation = 0;
          }

          //only start counting elevation at the second circle
          if (obj >= 2) {
            if (thisObject.type === "circle" && thisObject.groupType === "connectedLine" && thisObject.elevation !== undefined && thisObject.elevation !== null) {
              var delta = 0;
              if (group.length > 2 && obj >= 2) {
                delta = Math.abs(thisObject.elevation - group[obj - 2].elevation);
              } else {
                //  delta = Math.abs(thisObject.elevation); first point elevation doesn't get added
              }
              length += delta;
              if (thisObject.counted) {
                countedLength += delta;
                //if point is at an elevation change it counts as 2
                if (delta > 0) countedCount++; //elevation change points count as 2
              }
            }
          }

          if (thisObject.type === "circle" && thisObject.groupType === "connectedLine" && thisObject.adder && thisObject.adder > 0) {
            hasAdders = true;
            if (adderCounts[thisObject.adder]) adderCounts[thisObject.adder] += thisObject.adder;
            else adderCounts[thisObject.adder] = thisObject.adder;

            selAdderValue = thisObject.adder;
            length += thisObject.adder;
            countedLength += thisObject.adder;
          }

          if (thisObject.type === "circle") {
            count++;
            if (thisObject.counted) {
              countedCount++;
            }
          }
          if (thisObject.type === "line") {
            segments++;
            if (thisObject.counted) {
              countedSegments++;
            }
          }
        }
      }

      var groupCount = {
        totalCount: count,
        countedCount: countedCount,
        totalSegments: segments,
        countedSegments: countedSegments,
        totalLength: length,
        countedLength: countedLength,
        adderCounts: adderCounts
      };
      return groupCount;
    },

    getCMUoM: function(value) {
      if (value.name === "Centimeters") {
        return true;
      } else {
        return false;
      }
    },

    getInUoM: function(value) {
      if (value.name === "Inches") {
        return true;
      } else {
        return false;
      }
    },

    getFtUoM: function(value) {
      if (value.name === "Feet") {
        return true;
      } else {
        return false;
      }
    },

    getMUoM: function(value) {
      if (value.name === "Meters") {
        return true;
      } else {
        return false;
      }
    },

    isDisconnectedGroupValid: function(object) {
      var disconnectedGroups = [];
      var disconnectedGroup = { lines: 0, circles: [] };
      var connectedObjects = self.selectors.getObjectGroup(object.groupId);

      for (var i = 0; i < connectedObjects.length; i++) {
        if (connectedObjects[i].type === "line" && connectedObjects[i].counted) {
          disconnectedGroup.lines++;
        } else if (connectedObjects[i].type === "line" && !connectedObjects[i].counted) {
          disconnectedGroups.push(disconnectedGroup);
          disconnectedGroup = { lines: 0, circles: [] };
        } else if (connectedObjects[i].type === "circle") {
          disconnectedGroup.circles.push(connectedObjects[i]);
        }
      }

      disconnectedGroups.push(disconnectedGroup);

      for (var j = 0; j < disconnectedGroups.length; j++) {
        for (var k = 0; k < disconnectedGroups[j].circles.length; k++) {
          if (disconnectedGroups[j].circles[k].id === object.id) {
            if (disconnectedGroups[j].lines <= 1) {
              return false;
            }
          }
        }
      }

      return true;
    },

    canObjectBeDeleted: function(object) {
      if (object.multiDrawingLink) {
        self.callback({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "You cannot delete a linked point to a run on another drawing." } });
        return false;
      }

      //if we're down to 2 points in a connected line, they can't delete any more points.
      var connectedObjects = self.selectors.getObjectGroup(object.groupId);

      if (!connectedObjects || connectedObjects[0] === undefined) {
        self.callback({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "An error occured while deleting a point. Please try again shortly." } });
        return false;
      }

      //last object in a group can't be deleted
      if (object.takeoffId && connectedObjects.length <= 1 && (connectedObjects[0].groupType === "pointGroup" || connectedObjects[0].groupType === "searchResults")) {
        self.callback({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "You cannot delete the last point on a count linked to estimating." } });
        return false;
      }

      if (object.connectionIds && object.connectionIds.length >= 3) {
        self.callback({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "Object has multiple connected objects, deleting is restricted, please use shift+del to remove the entire object." } });
        return false;
      }

      if (connectedObjects.length <= 3 && connectedObjects[0].groupType === "connectedLine") {
        self.callback({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "You cannot delete any more individual points, press Shift+DEL to delete the whole object." } });
        return false;
      }

      return true;
    },

    destroyObject: function(object) {
      if (object.decorations) object.removeDecorations();
      self.canvas.remove(object);
    },

    clearCanvasTextObjects: function() {
      self.canvas.remove(self.circleLengthText);
      self.canvas.remove(self.circleAreaText);
      self.canvas.remove(self.rectangleLengthText);
      self.canvas.remove(self.rectangleAreaText);
    },

    isCanvasEmpty: function() {
      if (self.canvas.getObjects().length > 0) return false;
      else return true;
    },

    deleteLineConnections(lineId, connectedObjects) {
      for (var obj in connectedObjects) {
        if (connectedObjects.hasOwnProperty(obj)) {
          if (connectedObjects[obj].type === "circle" && connectedObjects[obj].connectionIds) {
            connectedObjects[obj].removeConnection(lineId);
          }
        }
      }
    },

    connectLineByOrdinal(connection, ordinal, connectedObjects) {
      // move inc line from object to next vertex in connectedObjects

      for (var obj in connectedObjects) {
        if (connectedObjects.hasOwnProperty(obj)) {
          if (connectedObjects[obj].type === "circle" && connectedObjects[obj].ordinal === ordinal) {
            self.connections.connect(connectedObjects[obj], connection);
            connectedObjects[obj].updateConnections();
          }
        }
      }
    },

    /**
     * @return {Promise<string[]>}
     */
    cloneObjects(objects) {
      const promises = [];

      objects.forEach(obj => {
        const promise = new Promise((resolve, reject) => {
          try {
            obj.clone(cloneResult => {
              resolve(cloneResult);
            });
          } catch(e) {
            reject(e);
          }
        });
        promises.push(promise);
      });

      return Promise.all(promises);
    },
  };

  return self;
})(MEPCanvas || {});
