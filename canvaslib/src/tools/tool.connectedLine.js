var MEPCanvas = (function(self) {
 /** ConnectedLine Tool
 *  Tool to draw a 'run' a set of circles with lines connecting them
 *  TODO refactor, this tool has become a Frankensteinian monster of epic proportions
 * 
 *  canvas.manager.js init calls bindToolConnectedLine
 *  set self.tool.name = 'connectedLine' to activate
 * 
 * 
 * Callbacks: 
 *          self.CALLBACK.getCurrentRunCallBack
 *          self.CALLBACK.continueRunCallBack  
 *          self.CALLBACK.endRunCallBack
 *          self.CALLBACK.cancelRunCallBack
 *          self.CALLBACK.displayVerticalInputCallback
 */
 
  self.bindToolConnectedLine = function() {
    var isConnectedLine = function() {
      return self.tool && "connectedLine" === self.tool.name && self.keys.activeCode !== 32 && self.mode.name !== self.MODES.pan;
    };

    var options = {
      groupId: "",
      groupType: "connectedLine",
      ordinal: 0,
      counted: true,
      detailScaleMultiplier: null,
      workspaceId: "",
      elevation: 0,
      radius: 1
    };

    var circle = null;
    var line = null;
    var runStarted = false;
    var lineWithoutLength = false;
    var checkedDetailScale = false;
    var elevationChanged = false;
    var currentElevation = 0;
    var elevationChange = 0;

    var lines = [];
    var objectsToSave = [];

    var isoLengthEntries = [];
    var additionStarts = 0;
    var startDraw = false;
    var groupCount = null;
    var keyboardCapturedData = "";
    var polarActive = false;

    self.canvas.on("mouse:up", function(event) {
      // if (isConnectedLine()) {
      //   if (self.isIsoMode && self.keys.manager.isCapturing()) {
      //     self.keys.manager.endCapture();
      //   }
      // }

      // if we are capturing keyboard input, we need to finish with
      //  space or esc before we can draw the endpoint
      if (isConnectedLine() && !self.keys.manager.isCapturing() && event.e.button === 0) {
        if (self.tool.continuedRun && !runStarted) {
          //set options values to the ones coming from the continued run
          options = setContinuedRunValues(self.tool.runInfo);
        }

        if (self.tool.groupId) options.groupId = self.tool.groupId;

        if (!self.tool.groupId && !options.groupId) {
          options.groupId = self.utils.generateGuid();
        }

        if (self.tool.takeoffId !== null && self.tool.takeoffId !== "") {
          options.takeoffId = self.tool.takeoffId;
        }
        if (self.toolProperties.elevation && self.toolProperties.elevation !== currentElevation) {
          currentElevation = options.elevation = elevationChange = self.toolProperties.elevation;
          elevationChanged = true;
        }

        if (self.tool.takeoffId !== null && self.tool.takeoffId !== "") {
          options.takeoffId = self.tool.takeoffId;
          options.takeoffItem = self.tool.takeoffItem;
        }

        if (self.toolProperties.elevation && self.toolProperties.elevation !== currentElevation) {
          currentElevation = options.elevation = elevationChange = self.toolProperties.elevation;
          elevationChanged = true;
        }

        runStarted = true;
        var pointer = self.canvas.getPointer(event.e);
        var points = [pointer.x, pointer.y, pointer.x, pointer.y];

        //if (self.isIsoMode && lines.length > 0) {
        //    self.keys.manager.addWatchHandler(function (event, keyData) {
        //        self.sendKeyboardInfo(event, keyData);

        //        if (event === 'complete') {
        //            if (!isNaN(parseFloat(keyData.capture))) {
        //                isoLengthEntries.push({
        //                    'ordinal': options.ordinal - 2,
        //                    'value': parseFloat(keyData.capture)
        //                });
        //            }
        //            keyboardCapturedData = parseFloat(keyData.capture);
        //        }
        //    });

        //}

        if (!startDraw) {
          options.ordinal = options.ordinal + 2;

          if (lines.length > 0) {
            objectsToSave.push(line);
          }

          var lengthText = self.decorations.drawLengthText("", { groupType: options.groupType });

          if (polarActive && lines.length > 0) {
            points = [lines[lines.length - 1].x2, lines[lines.length - 1].y2, pointer.x, pointer.y];
            line = self.objects.buildLine(options, points);
          } else {
            line = self.objects.buildLine(options, points);
          }

          self.decorations.attach(line, lengthText, false);
          //line is drawn first but counts second in the run so change the ordinal back one for the next circle.
          options.ordinal = options.ordinal - 1;

          //if ctrl is held down uncount the circle
          if (self.keys.active === self.keybindings["uncount"] || self.keys.active === self.keybindings["uncount"].toUpperCase()) {
            options.counted = false;
          }

          if (lines.length === 0) {
            var connection = [{ attach: "start", line: line }];
            //  var connectionId = [{ attach: "start", lineId: line.id }];
            circle = self.objects.buildCircle(options, line.x1, line.y1, null, line);

            self.connections.connect(circle, connection);

            if (self.tool.continuedRun) {
              //update the first point with the continued run info if this is a continued run
              circle.multiDrawingLink = {
                linkRevisionId: self.tool.runInfo.revisionId,
                linkDrawingName: self.tool.runInfo.drawingName,
                linkPointId: self.tool.runInfo.linkPointId,
                linkLength: self.tool.runInfo.length,
                linkCount: self.tool.runInfo.count,
                thisLength: 0,
                thisCount: 0,
                thisRevisionId: self.drawingId,
                thisDrawingName: self.drawingName,
                allCounts: self.tool.drawingCounts
              };

              var linkText = self.decorations.drawLink("3", { position: "left" });
              self.decorations.attach(circle, linkText, true);
            }
          } else if (polarActive) {
            var connections = [{ attach: "end", line: lines[lines.length - 1] }, { attach: "start", line: line }];
            // var connectionIds = [{ attach: "end", lineId: lines[lines.length - 1].id }, { attach: "start", lineId: line.id }];
            circle = self.objects.buildCircle(options, lines[lines.length - 1].x2, lines[lines.length - 1].y2, lines[lines.length - 1], line);
            self.connections.connect(circle, connections);
          } else {
            redrawLine();
            var connections2 = [{ attach: "end", line: lines[lines.length - 1] }, { attach: "start", line: line }];
            //  var connection2Ids = [{ attach: "end", lineId: lines[lines.length - 1].id }, { attach: "start", lineId: line.id }];
            circle = self.objects.buildCircle(options, line.x1, line.y1, lines[lines.length - 1], line);
            self.connections.connect(circle, connections2);
          }

          if (self.keys.active === self.keybindings["disconnect"] || self.keys.active === self.keybindings["disconnect"].toUpperCase()) {
            line.counted = false;
          } else {
            line.counted = true;
          }

          // if (!self.isIsoMode) {
          //   circle.locked = true;
          //   line.locked = true;
          // }
          lines.push(line);
          self.canvas.add(circle);

          //set style of uncounted circle
          if (self.keys.active === self.keybindings["uncount"] || self.keys.active === self.keybindings["uncount"].toUpperCase()) circle.counted = false;
          else circle.counted = true;

          if (self.adderMode) {
            circle.adder = self.adderValue;
            circle.counted = false;
            var adderText = self.decorations.drawAdderText(circle.adder + self.DRAWINGSCALE.drawingUoM.abbreviation);
            self.decorations.attach(circle, adderText, true);
          }

          if (circle.decorations) {
            circle.visibleDecorations = true; // force to display the adder of circle
            circle.updateDecorations(false);
            circle.showDecorations(true);
            circle.visibleDecorations = false; // reset to display the adder of circle
          }

          self.utils.setObjectSpecialStyle(circle);

          objectsToSave.push(circle);
          self.canvas.add(line);

          self.utils.setObjectSpecialStyle(line);

          if (!checkedDetailScale) {
            var detailScale = self.utils.getDetailScale(circle);
            options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
            options.workspaceId = detailScale.workspaceId;
            line.detailScaleMultiplier = options.detailScaleMultiplier;
            line.workspaceId = options.workspaceId;
            circle.detailScaleMultiplier = options.detailScaleMultiplier;
            circle.workspaceId = options.workspaceId;
            for (var i = 0; i < objectsToSave.length; i++) {
              objectsToSave[i].detailScaleMultiplier = options.detailScaleMultiplier;
              objectsToSave[i].workspaceId = options.workspaceId;
            }
            checkedDetailScale = true;
          }

          options.ordinal = options.ordinal + 1;

          elevationChange = 0;
          self.currentRun = objectsToSave;

          self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.data.serializeAllObjects(self.currentRun) } });
          self.canvas.requestRenderAll();
        }
      }
    });

    function setContinuedRunValues(runInfo) {
      var continuedRunOptions = {
        groupId: runInfo.groupId,
        groupType: "connectedLine",
        layer: runInfo.layer,
        layerId: runInfo.layerId,
        styleId: runInfo.styleId,
        baseFill: runInfo.baseFill,
        baseStroke: runInfo.baseStroke,
        baseVertexStroke: runInfo.baseVertexStroke,
        strokeWidth: runInfo.strokeWidth,
        ordinal: 0,
        counted: true,
        detailScaleMultiplier: null,
        workspaceId: "",
        elevation: 0
      };
      return continuedRunOptions;
    }

    self.canvas.on("mouse:move", function(event) {
      if (isConnectedLine()) {
        if (self.tool.isAddition) {
          // might not be the best place for this
          // check to see if the addition has started, create the first line, update the last circle with first line
          // start run
          if (line === null) {
            startDraw = false;
            runStarted = true;
            options.groupId = self.tool.groupId;
            var group = self.selectors.getObjectGroup(options.groupId);
            group = _.sortBy(group, "ordinal");
            var lastCircle = _.last(group, 1);
            var lastLine = group[1];
            var x = lastCircle.left;
            var y = lastCircle.top;
            var startPoints = [x, y, x, y];
            options.ordinal = lastCircle.ordinal + 1;
            options.fill = lastCircle.baseFill;
            options.baseFill = lastCircle.baseFill;
            options.baseStroke = lastLine.baseStroke;
            options.baseVertexStroke = lastCircle.baseVertexStroke;
            options.baseStrokeDashArray = lastLine.baseStrokeDashArray;
            options.styleId = lastLine.styleId;
            options.stroke = lastLine.baseStroke;
            options.vertexStroke = lastCircle.baseVertexStroke;
            options.radius = lastCircle.radius;
            options.strokeDashArray = lastLine.baseStrokeDashArray;
            options.strokeWidth = lastLine.strokeWidth;
            options.takeoffId = lastCircle.takeoffId;
            options.takeoffItem = lastCircle.takeoffItem;
            options.detailScaleMultiplier = lastCircle.detailScaleMultiplier;
            options.workspaceId = lastCircle.workspaceId;
            options.isIsometric = self.isIsoMode;
            options.jobId = lastCircle.jobId;
            options.jobName = lastCircle.jobName;
            options.elevation = lastCircle.elevation;
            additionStarts = group.length;
            checkedDetailScale = true;
            //      if (options.takeoffId !== '' && options.takeoffId !== null) {
            options.counted = true;
            // }
            line = self.objects.buildLine(options, startPoints);
            var lengthText = self.decorations.drawLengthText("", { groupType: options.groupType });
            self.decorations.attach(line, lengthText, false);
            lines.push(line);
            self.canvas.add(line);

            var connection = [{ attach: "start", line: line }];
            //  var connectionId = { attach: "start", lineId: line.id };
            // lastCircle.connectionIds.push(connectionId);
            self.connections.connect(lastCircle, connection);

            lastCircle.line2 = line;
            lastCircle.line2Id = line.id;

            for (var i = 0; i < group.length - 1; i++) {
              objectsToSave.push(group[i]);
            }
            objectsToSave.push(lastCircle);
          }
        }

        if (self.keys.active) {
          if (self.keys.active.toUpperCase() === self.keybindings["disconnect"].toUpperCase()) {
            polarActive = false;
          } else if ((self.polarMode && self.keys.active.toUpperCase() !== self.keybindings["polar"].toUpperCase()) || (!self.polarMode && self.keys.active.toUpperCase() === self.keybindings["polar"].toUpperCase())) {
            polarActive = true;
          } else {
            polarActive = false;
          }
        } else {
          polarActive = self.polarMode;
        }

        if (!runStarted) {
          return;
        } else {
          startDraw = false;
        }

        if (line.decorations) line.showDecorations(false);


        
        redrawLine();

        if (self.keys && self.keys.active && self.keys.active.toUpperCase() === self.keybindings["disconnect"].toUpperCase()) {
          line.counted = false;
          line.length = 0;
        } else {
          line.counted = true;
        }
        self.utils.setObjectSpecialStyle(line);

        var lineLengths = self.calculate.scaledLineLength(line);
        line.length = lineLengths.length;
        line.rawLength = lineLengths.rawLength;

        if (line.decorations) {
          line.updateDecorations(true);
          line.showDecorations(true);
        }
        line.setCoords();
        line.visible = true;
        self.canvas.requestRenderAll();
      }
      else if(line){
        line.visible = false;
      }
    });

    function redrawLine() {
      var pointer = self.canvas.getPointer(event.e);
      var x2, y2;
      if (polarActive) {
        var points = self.calculate.calculatePolarAngle(line.x1, line.y1, pointer.x, pointer.y);
        x2 = points.x2;
        y2 = points.y2;
      } else {
        x2 = pointer.x;
        y2 = pointer.y;
      }

      line
        .set({ x2: x2, y2: y2 })
        .set("scaleX", self.scale)
        .set("scaleY", self.scale);
    }

    self.canvas.on("key:down", function(e) {
      if (isConnectedLine()) {

     //   e.originalEvent.bubbles = false;
        if (e.which === self.HOTKEYS.Enter) {
          /* end run */
          if(self.runValid) endRun(null, true);
        } else if (e.which === self.HOTKEYS.Escape) {
          if (objectsToSave.length > 1) {
            e.preventDefault(); //keep esc from reaching the ticksheet
            e.stopPropagation();
            undo();
          } else {
            cancelRun();
          }
        } else if (e.key === self.keybindings["disconnect"]) {
          //disconnected Run
          line.counted = false;
          line.length = 0;

          if (line.decorations) {
            line.showDecorations(false);
          }

          self.utils.setObjectSpecialStyle(line);
          self.canvas.requestRenderAll();
        }
      }
    });

    self.canvas.on(self.EVENTS.endRun, function(e) {
      if (isConnectedLine()) {
        endRun(e.continueRun, false);
      }
    });

    self.canvas.on(self.EVENTS.setElevation, function(e) {
      if (isConnectedLine()) {
        setElevation(e.elevation);
      }
    });

    function setElevation(elevation) {
      elevationChanged = true;
      elevationChange = elevation - options.elevation;
      options.elevation = elevation;
      currentElevation = options.elevation = self.toolProperties.elevation = elevation; //wtf

      // show elevation indicator if the run has at least one point
      if (objectsToSave.length > 1 && objectsToSave[objectsToSave.length - 1].elevation !== elevation) {
        var crossPoint = {};
        var bindInfo = {
          left: 0,
          top: 0,
          radius: 0,
          solidStroke: true,
          bindObj: {}
        };
        elevationChanged = false;
        var elevationPoint = objectsToSave[objectsToSave.length - 1];

        bindInfo.left = elevationPoint.left;
        bindInfo.top = elevationPoint.top;
        bindInfo.radius = elevationPoint.radius;
        elevationPoint.elevation = elevation;

        var indicatorStyle = elevationPoint.elevation > 0 ? self.ELEVATION_INDICATOR.above : self.ELEVATION_INDICATOR.below;
        crossPoint = self.decorations.drawCrossPoint(bindInfo.left, bindInfo.top, bindInfo.radius, indicatorStyle);
        self.decorations.attach(elevationPoint, crossPoint.line1, true);
        self.decorations.attach(elevationPoint, crossPoint.line2, true);

        var elevationText = self.decorations.drawElevationText(elevationPoint.elevation, self.DRAWINGSCALE.drawingUoM.abbreviation);
        self.decorations.attach(elevationPoint, elevationText, true);

        if (elevationPoint.decorations) {
          elevationPoint.visibleDecorations = true; // force to display the elevation and cross point
          elevationPoint.updateDecorations(false);
          elevationPoint.showDecorations(true, true);
          elevationPoint.visibleDecorations = false; // reset to display the elevation and cross point
        }
      }
    }

    function endRun(continueRun, runEndedFromCanvas) {
      if (objectsToSave.length > 2) {
        runStarted = false;

        for (var obj in objectsToSave) {
          if (objectsToSave.hasOwnProperty(obj)) {
            if (objectsToSave[obj].decorations) {
              objectsToSave[obj].showDecorations(false);
            }
          }
        }
        //remove extra line from last circle
        objectsToSave[objectsToSave.length - 1].removeConnection(line.id);
        self.canvas.remove(line);

        if (line.decorations) line.removeDecorations();

        if (self.isIsoMode) {
          var x = 0;

          for (var i = 0; i < objectsToSave.length; i++) {
            if (objectsToSave[i].type === "line") {
              var result = $.grep(isoLengthEntries, function(e) {
                return e.ordinal === objectsToSave[i].ordinal;
              });
              if (result.length > 0) {
                if (isNaN(result[0].value) || result[0].value === 0) {
                  lineWithoutLength = true;
                } else {
                  objectsToSave[i].isoLength = result[0].value;
                }
              } else {
                lineWithoutLength = true;
              }

              x++;
            } else {
              objectsToSave[i].isoLength = 0;
            }
          }
          if (lineWithoutLength) {
            for (var i = 0; i < objectsToSave.length; i++) {
              //if any line segments do not have a valid isoLength, the whole group will be uncounted until they enter it in the info directive.

              objectsToSave[i].counted = false;
              self.utils.setObjectSpecialStyle(objectsToSave[i]);
            }
            self.canvas.requestRenderAll();
          }
        }
        for (var c = 0; c < objectsToSave.length; c++) {
          objectsToSave[c].locked = false;
        }
        if (self.adderMode) {
          self.toggleAdderMode(false);
        }

        if (keyboardCapturedData) {
          objectsToSave[objectsToSave.length - 1].elevation = keyboardCapturedData;
        }

        //count the final group of objects for saving
        groupCount = self.utils.getObjectGroupCounts(objectsToSave);
        var drawingCounts = [];
        if (self.tool.drawingCounts) drawingCounts = self.tool.drawingCounts;

        //if continued run from previous page add a drawingCount to the first point
        if (self.tool.continuedRun) {
          var drawingCount = {
            revisionId: self.drawingId,
            drawingName: self.drawingName,
            linkPointId: objectsToSave[0].id,
            groupId: options.groupId,
            length: groupCount.countedLength,
            count: groupCount.countedCount,
            segment: groupCount.countedSegments
          };
          drawingCounts.push(drawingCount);
        }

        //if continuing run to another page add drawing count to last point
        var drawingCount2 = {};
        if (continueRun) {
          drawingCount2 = {
            revisionId: self.drawingId,
            drawingName: self.drawingName,
            linkPointId: objectsToSave[objectsToSave.length - 1].id,
            groupId: options.groupId,
            length: groupCount.countedLength,
            count: groupCount.countedCount,
            segment: groupCount.countedSegments
          };
          drawingCounts.push(drawingCount2);
        }

        if (self.tool.continuedRun) {
          //update the first point with the continued run calculated length and count if this is a continued run
          objectsToSave[0].multiDrawingLink.thisLength = groupCount.countedLength;
          objectsToSave[0].multiDrawingLink.thisCount = groupCount.countedCount;
          objectsToSave[0].multiDrawingLink.allCounts = drawingCounts;
          objectsToSave[0].supportHover = true;

          //if more than one drawing in the continued run group we need the counts

          //if not continuing the run further consume the continued run localstorage info.
          if (!continueRun) self.callback({ name: "runContinuedSuccessfullyCallBack", type: "notify", data: {} });
        }

        if (continueRun) {
          //add multiDrawingLink to last circle in the run

          objectsToSave[objectsToSave.length - 1].multiDrawingLink = {
            linkRevisionId: "PENDING",
            linkDrawingName: "PENDING",
            linkPointId: "PENDING",
            linkLength: 0,
            linkCount: 0,
            thisRevisionId: self.drawingId,
            thisDrawingName: self.drawingName,
            thisLength: groupCount.countedLength,
            thisCount: groupCount.countedCount,
            allCounts: drawingCounts
          };

          objectsToSave[objectsToSave.length - 1].supportHover = true;

          var runInfo = {
            revisionId: self.drawingId,
            drawingName: self.drawingName,
            groupId: objectsToSave[objectsToSave.length - 1].groupId,
            drawingCount: drawingCounts,
            count: groupCount.countedCount,
            length: groupCount.countedLength,
            linkPointId: objectsToSave[objectsToSave.length - 1].id,
            layer: objectsToSave[objectsToSave.length - 1].layer,
            layerId: objectsToSave[objectsToSave.length - 1].layerId,
            styleId: objectsToSave[objectsToSave.length - 1].styleId,
            fill: objectsToSave[objectsToSave.length - 1].fill,
            baseFill: objectsToSave[objectsToSave.length - 1].baseFill,
            stroke: objectsToSave[objectsToSave.length - 1].stroke,
            baseStroke: objectsToSave[objectsToSave.length - 1].baseStroke,
            vertexStroke: objectsToSave[objectsToSave.length - 1].vertexStroke,
            baseVertexStroke: objectsToSave[objectsToSave.length - 1].baseVertexStroke,
            strokeWidth: objectsToSave[objectsToSave.length - 2].strokeWidth, //get stroke width from line to account for max line width, circle gets reduced automatically.
            groupType: "connectedLine",
            takeoffId: objectsToSave[objectsToSave.length - 1].takeoffId,
            takeoffItem: objectsToSave[objectsToSave.length - 1].takeoffItem
          };

          self.callback({ name: self.CALLBACK.continueRunCallBack, type: "notify", data: { runInfo: runInfo } });
        }

        objectsToSave[objectsToSave.length - 1].line2 = null;
        objectsToSave[objectsToSave.length - 1].line2Id = -1;
        self.utils.setObjectsSelectionBehavior(objectsToSave);
        if(runEndedFromCanvas) {
                 self.data.saveObjects(objectsToSave, {isNew: false, unCount: false, notify:true, context: null, runEnded: runEndedFromCanvas}); 
        }

        self.callback({ name: self.CALLBACK.endRunCallBack, type: "notify", data: {} });
        resetToolState();
        self.canvas.requestRenderAll();
      } else {
        cancelRun(!runEndedFromCanvas);
        //cant create a single point in a run
      }
    }

    self.canvas.on(self.EVENTS.cancelRun, function(external) {
      if (isConnectedLine()) {
        cancelRun(external);
      }
    });

    function undo() {
      //remove working line
      if (line && line.decorations) line.removeDecorations();
      self.canvas.remove(line);
      //set working line to last saved line

      //remove last circle and last saved line
      self.canvas.remove(objectsToSave[objectsToSave.length - 1]);
      if (objectsToSave[objectsToSave.length - 1].decorations) objectsToSave[objectsToSave.length - 1].removeDecorations();
      objectsToSave.pop();
      self.canvas.remove(objectsToSave[objectsToSave.length - 1]);
      if (objectsToSave[objectsToSave.length - 1].decorations) objectsToSave[objectsToSave.length - 1].removeDecorations();
      objectsToSave.pop();
      if (objectsToSave.length > 1) {
        line = objectsToSave[objectsToSave.length - 1].connections[1].line;
      } else if (objectsToSave.length === 1) {
        line = objectsToSave[objectsToSave.length - 1].connections[0].line;
      }
      options.ordinal = options.ordinal - 2; 
      self.canvas.add(line);
      line.showDecorations(false);
      self.canvas.requestRenderAll();
      self.currentRun = objectsToSave;

      self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.data.serializeAllObjects(self.currentRun) } });
    }

    function cancelRun(external) {
      runStarted = false;
      if (line && line.decorations) line.removeDecorations();

      self.canvas.remove(line);

      for (var obj in objectsToSave) {
        if (objectsToSave.hasOwnProperty(obj)) {
          if (self.tool.isAddition && obj > additionStarts - 1) {
            if (objectsToSave[obj].decorations) {
              objectsToSave[obj].removeDecorations();
            }

            self.canvas.remove(objectsToSave[obj]);
          } else if (self.tool.isAddition && obj == additionStarts - 1) {
            objectsToSave[obj].line2 = null;
            objectsToSave[obj].line2Id = -1;
            //if addition dont erase the last vertex
          } else if (!self.tool.isAddition) {
            if (objectsToSave[obj].decorations) objectsToSave[obj].removeDecorations();
            self.canvas.remove(objectsToSave[obj]);
          }
        }
      }

      if (self.adderMode) {
        self.toggleAdderMode(false);
      }
      self.callback({ name: self.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external, groupId: options.groupId } });
      resetToolState();

    }

    function resetToolState() {
      //universal
      objectsToSave.length = 0;
      lines.length = 0;
      circle = null;
      line = null;
      self.tool.groupId = "";
      self.tool.takeoffId = null;
      self.tool.takeoffItem = null;
      options.groupId = "";
      options.takeoffId = null;
      options.takeoffItem = null;
      options.layer = undefined;
      options.layerId = undefined;
      options.styleId = undefined;
      options.counted = true;
      options.ordinal = 0;
      options.elevation = 0;
      options.fill = undefined;
      options.baseFill = undefined;
      options.baseStroke = undefined;
      options.baseVertexStroke = undefined;
      options.stroke = undefined;
      options.strokeWidth = undefined;
      options.radius = 1;
      options.vertexStroke = undefined;
      options.strokeDashArray = undefined;
      options.detailScaleMultiplier = null;
      options.workspaceId = "";
      checkedDetailScale = false;
      isoLengthEntries = [];
      lineWithoutLength = false;
      additionStarts = 0;
      keyboardCapturedData = "";
      groupCount = null;
      currentElevation = 0;
      elevationChange = 0;
      self.toolProperties.elevation = 0;
      elevationChanged = false;
      self.keys.manager.removeWatchHandler();
      self.sendKeyboardInfo("clear", { category: "", isCapturing: false, capture: "" });
      self.utils.resetActiveTool();
      self.callback({ name: self.CALLBACK.displayVerticalInputCallback, type: "notify", data: { displayState: false } });
    }
  };

  return self;
})(MEPCanvas || {});
