var MEPCanvas = (function(self) {
 /** Brush Tool
 *  Simple tool to allow free hand drawing (like a paint brush)
 * 
 *  canvas.manager.js init calls bindToolBrush
 *  set self.tool.name = 'arrowLine' to activate
 *  configure styles by changing values of self.toolProperties in canvas.manager.js
 */
  
  self.bindToolBrush = function() {
    const TYPE_BRUSH = 'brush';

    const options = {
      groupId: '',
      groupType: TYPE_BRUSH,
    };

    const objectsToSave = [];

    self.canvas.on('mouse:up', createHandler(onMouseUp));
    self.canvas.on('mouse:move', createHandler(onMouseMove));
    self.canvas.on('path:created', createHandler(onPathCreated));
    self.canvas.on('key:down', createHandler(onKeyDown));
    self.canvas.on(self.EVENTS.endRun, createHandler(endRun));
    self.canvas.on(self.EVENTS.cancelRun, createHandler(cancelRun));

    return;

    function onMouseUp() {
      if (self.canvas.isDrawingMode === true) {
        self.canvas.isDrawingMode = false;
      }
    }

    function onMouseMove() {
      if (self.canvas.isDrawingMode === false) {
        self.canvas.isDrawingMode = true;

        self.canvas.freeDrawingBrush.color = self.toolProperties.stroke;
        self.canvas.freeDrawingBrush.width = self.toolProperties.strokeWidth;
      }
    }

    function onPathCreated(event) {
      if (!options.groupId) {
        options.groupId = self.utils.generateGuid();
      }

      const path = self.objects.buildPath(event.path, options);
      objectsToSave.push(path);
      self.currentRun = objectsToSave;
      self.callback({
        name: self.CALLBACK.getCurrentRunCallBack,
        type: 'notify',
        data: {currentRun: self.currentRun},
      });
    }

    function onKeyDown(e) {
      if (e.which === self.HOTKEYS.Enter) {
        endRun();
      } else if (e.which === self.HOTKEYS.Escape) {
        cancelRun();
      }
    }

    function endRun() {
      self.data.saveObjects(objectsToSave, {
        isNew: true,
        unCount: false,
        notify: false,
        context: null,
      });
      resetToolState();
    }

    function cancelRun(external) {
      objectsToSave.forEach(obj => {
        self.canvas.remove(objectsToSave[obj]);
      });

      resetToolState();

      self.callback({
        name: self.CALLBACK.cancelRunCallBack,
        type: 'notify',
        data: {external: Boolean(external)},
      });
    }

    function resetToolState() {
      self.tool.groupId = '';
      self.tool.takeoffId = null;
      options.groupId = '';

      objectsToSave.length = 0;

      self.utils.resetActiveTool();
    }

    /**
     * Creates event handler (function) for this tool.
     * @param {function} handler
     */
    function createHandler(handler) {
      return function(eventArg) {
        if (self.tool && self.tool.name === TYPE_BRUSH) {
          handler(eventArg);
        }
      };
    }
  };

  return self;
})(MEPCanvas || {});
