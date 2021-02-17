var MEPCanvas = (function(self) {
  // key handler for canvas events
  // needs to be consolidated with angular key event handlers or rethought entirely
  // Im not entirely sure this is even working.
  self.bindKeyboardEvents = function() {
    var lastDownTarget;
    var element = self.canvas.upperCanvasEl;

    $(document).mousedown(function(e) {
      if (lastDownTarget) {
        if (e.target.id !== "addToRunClick") {
          lastDownTarget = e.target;
        }
      } else {
        lastDownTarget = e.target;
      }
    });

    $(document).keydown(function(e) {
      if (lastDownTarget === element && $(":focus").length === 0) {
        // monitor hot keys
        self.keys.pressedKeys[e.keyCode] = 1;
        self.keys.manager.keyHandler(e);
        self.keys.active = e.key;
        self.keys.activeCode = e.keyCode;
        self.keys.shift = e.shiftKey;
        self.keys.ctrl = e.ctrlKey;
        self.keys.alt = e.altKey;
        if (self.keys.activeCode === self.HOTKEYS.spacebar) {
          self.utils.setCursors(self.CURSORS.default, self.CURSORS.hover);
        }
        self.canvas.fire("key:down", e);

        // Prevent bubbling
        // Keyboard events should use our key:down method
        // Helps stop page scrolling when using cursor keys

        // I re-enabled bubbling to fix the pass through to the UI hotkey handler in angular, did not see an issue with cursor keys
        return true;
      }
    });

    $(document).keyup(function(e) {
      if (lastDownTarget === element && $(":focus").length === 0) {
        // turn off hotkeys.
        self.keys.pressedKeys[e.keyCode] = 0;
        self.keys.active = null;
        self.keys.activeCode = null;
        self.keys.shift = false;
        self.keys.ctrl = false;
        self.keys.alt = false;
        self.canvas.fire("key:up", e);
        if (self.runInProgress) {
          self.utils.setCursors(self.CURSORS.activeTool, self.CURSORS.activeTool);
        }
        e.preventDefault();
        // Prevent bubbling
        // Keyboard events should use our key:up method
        // Helps stop page scrolling when using cursor keys

        // I re-enabled bubbling to fix the pass through to the UI hotkey handler in angular, did not see an issue with cursor keys
        return true;
      }
    });
  };

  return self;
})(MEPCanvas || {});
