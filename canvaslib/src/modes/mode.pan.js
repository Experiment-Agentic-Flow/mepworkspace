var MEPCanvas = (function(self) {
  /** Canvas pan/zoom handler (always active unless in active run)
 *  left click and drag moves canvas view port around 
 *  mouse wheel zooms in or out
 *  keyboard arrow keys pan 
*/

  self.bindPanMode = function() {
    var mouseDown = false;

    var isPatternSearch = function() {
      return "Auto Count" === self.mode.name;
    };

    var canPan = function(event) {
      let button = -1;
      if(event && event.button)
        button = event.button;

      let allowed = !isPatternSearch() && !self.hasTarget && (!self.runInProgress || self.keys.activeCode === self.HOTKEYS.spacebar || button === 1 || self.mode.name === self.MODES.pan);

      return allowed;
    };

    var panKey = function(key) {
      var panKeys = [37, 38, 39, 40];
      var allowed = panKeys.includes(key);
      return allowed;
    };

    self.canvas.on("mouse:down:before", function(event) {
      if (canPan(event.e) && !mouseDown) {
        self.utils.setCursors(self.CURSORS.panning, self.CURSORS.panning);
        // self.canvas.defaultCursor = "grabbing"; // does not always show grabbing cursor, no clue why
        // self.canvas.hoverCursor = "grabbing";
        mouseDown = true;
        self.canvas.selection = false;

        self.canvas.requestRenderAll();
      }
    });

    self.canvas.on("mouse:move", function(event) {
      if (mouseDown) {
        var delta = new fabric.Point(event.e.movementX, event.e.movementY);
        self.canvas.relativePan(delta);
        self.canvas.requestRenderAll();
      }
    });

    self.canvas.on("key:down", function(event) {
      if (panKey(event.keyCode)) {

        var delta;

        switch (event.keyCode) {
          case 39: //pan left on right arrow
            delta = new fabric.Point(-self.PANSTEP * self.canvas.getZoom(), 0);
            break;
          case 40: //pan up on down arrow
            delta = new fabric.Point(0, -self.PANSTEP * self.canvas.getZoom());
            break;

          case 37: //pan right on left arrow
            delta = new fabric.Point(self.PANSTEP * self.canvas.getZoom(), 0);
            break;

          case 38: //pan down on up arrow
            delta = new fabric.Point(0, self.PANSTEP * self.canvas.getZoom());
            break;

          default:
            break;
        }

        self.canvas.relativePan(delta);
        self.canvas.requestRenderAll();
      }
    });

    self.canvas.on("mouse:up", function(event) {
      if (mouseDown) {
        if(self.mode.name === self.MODES.pan){
          self.utils.setCursors(self.CURSORS.default, self.CURSORS.default);
        }    
        else if(self.runInProgress){
          self.utils.setCursors(self.CURSORS.activeTool,self.CURSORS.activeTool);
        }   
        else {
          self.utils.setCursors(self.CURSORS.default, self.CURSORS.hover);
        }

        self.canvas.selection = true;
        if(event.e.button ===2){
          self.utils.setCursors(self.CURSORS.panning, self.CURSORS.panning);
        }
        else{
          mouseDown = false;
        }
      }
    });

    self.canvas.on("pan:cancelled", function(event) {
      mouseDown = false;
      self.utils.setCursors(self.CURSORS.default, self.CURSORS.default);
    });

    self.canvas.on("mouse:wheel", event => {
      const delta = event.e.wheelDelta ? event.e.wheelDelta / 10 : event.e.detail ? -event.e.detail : 0;

      let zoom = self.canvas.getZoom() + delta / 100;

      if (zoom > 5) zoom = 5;
      if (zoom < 0.1) zoom = 0.1;

      self.canvas.zoomToPoint({ x: event.e.offsetX, y: event.e.offsetY }, zoom);
      self.canvas.requestRenderAll();
      event.e.preventDefault();
      event.e.stopPropagation();
    });
  };

  return self;
})(MEPCanvas || {});
