import ActiveCanvas from '../+state/active-canvas';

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
export default class Filter {
  /**
   * hides all objects
   */
  static hideAll() {
    var objects = ActiveCanvas.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        objects[obj].set({ visible: false });
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  /**
   * show all objects
   */
  static showAll() {
    var objects = ActiveCanvas.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        objects[obj].set({ visible: true });
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  /**
   * shows objects of the provided grouptypes
   * hides the other grouptypes
   * @param {types} string[] array of types to display.
   */
  showGroupTypes(types: string[]) {
    var objects = Filter.filterByProperty('groupType', types, true);
    ActiveCanvas.canvas.requestRenderAll();
  }

  /**
   * shows objects with the provided systemIds
   * hides the other systems
   * @param {systems} string[] array of system ids to display.
   */
  static showSystems(systems: string[]) {
    var objects = Filter.filterByProperty('systemId', systems, true);
    ActiveCanvas.canvas.requestRenderAll();
  }

  /**
   * filters all objects of which the supplied property matches the supplied value
   * @param {attr} string object property to check.
   * @param {vals} string[] values to adjust display.
   *  @param {visible} boolean visible state of objects filtered, will set the other objects on the canvas to the opposite.
   */
  static filterByProperty(attr: string, vals: string[], visible: boolean) {
    var objects = ActiveCanvas.canvas.getObjects();

    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (vals.includes((objects as any)[obj][attr])) {
          //ooof that felt dirty to write todo: see if there's a more type safe way to do this attribute comparison
          objects[obj].set({ visible: visible });
        } else {
          objects[obj].set({ visible: !visible });
        }
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }
}
