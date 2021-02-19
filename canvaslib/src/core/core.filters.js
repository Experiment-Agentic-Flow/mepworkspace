var MEPCanvas = (function(self) {
  /** annotation object filters
   * select different objects on the canvas and display them to the user hides all others
   * 
   * Example use case:
   * 
   * Only show takeoff runs self.filters.showGroupTypes(['connectedLine'])
   * Only show takeoff counts self.filters.showGroupTypes(['pointGroup'])
   * Display takeoff from system1 and system2 self.filters.showSystems(['system1id','system2id'])
   * 
   * self.filters.
   *              hideAll
   *              showAll
   *              showGroupTypes
   *              showSystems
   *              filterByProperty
  */
 
  self.filters = {
     /**
     * hides all objects
     */
    hideAll: function() {
      var objects = self.canvas.getObjects();
      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          objects[obj].set({ visible: false });
        }
      }
      self.canvas.requestRenderAll();
    },

    /**
     * show all objects
     */
    showAll: function() {
      var objects = self.canvas.getObjects();
      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          objects[obj].set({ visible: true });
        }
      }
      self.canvas.requestRenderAll();
    },

    /**
     * shows objects of the provided grouptypes
     * hides the other grouptypes
     * @param {types} string[] array of types to display.
     */
    showGroupTypes: function(types) {
      var objects = self.filters.filterByProperty("groupType", types, true);
      return objects;
    },

    /**
     * shows objects with the provided systemIds
     * hides the other systems
     * @param {systems} string[] array of system ids to display.
     */
    showSystems: function(systems) {
      var objects = self.filters.filterByProperty("systemId", systems, true);
      return objects;
    },

    /**
     * filters all objects of which the supplied property matches the supplied value
     * @param {attr} string object property to check.
     * @param {vals} string[] values to adjust display.
     *  @param {visible} boolean visible state of objects filtered, will set the other objects on the canvas to the opposite.
     */
    filterByProperty: function(attr, vals, visible) {
      var objects = self.canvas.getObjects();
      var group = [];

      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          if (vals.includes(objects[obj][attr])) {
            objects[obj].set({ visible: visible });
          } else {
            objects[obj].set({ visible: !visible });
          }
        }
        self.canvas.requestRenderAll();
      }

      return group;
    }
  };

  return self;
})(MEPCanvas || {});
