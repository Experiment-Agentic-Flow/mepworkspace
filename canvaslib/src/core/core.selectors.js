var MEPCanvas = (function (self) { 
    /** annotation object selectors
     *  utilities for locating different objects or groups of objects within the canvas objects collection
     * 
     * self.selectors
     *              getActiveObject
     *              getObjectGroup
     *              getObjectsByTakeoffId
     *              getObjectGroupIdById
     *              getAllCountedTakeoffByGroupTypes
     *              getAnnotationById
     */

    self.selectors = {
  
        /**
        * returns the active object
        */
        getActiveObject: function () {
            var obj = self.canvas.getActiveObjects() || self.canvas.getActiveObject();
            return obj ? obj : null;
        },

        /**
        * Returns a group of objects by id in ordinal order.
        * @param {groupId} id.
        */
        getObjectGroup: function (groupId) {
            var objects = self.canvas.getObjects();
            var group = [];
            for (var obj in objects) {
                if (objects.hasOwnProperty(obj)) {
                    if (objects[obj].groupId === groupId) {
                        group.push(objects[obj]);
                    }
                }
            }
            group = _.sortBy(group, 'ordinal'); //always return groups in an ordinal order
            return group;
        },
  
        /**
        * Returns group of objects by takeoffId
        * @param {takeoffId} id.
        */
        getObjectsByTakeoffId: function (takeoffId) {
            var objects = self.canvas.getObjects();
            var group = [];
            for (var obj in objects) {
                if (objects.hasOwnProperty(obj)) {
                    if (objects[obj].takeoffId === takeoffId) {
                        group.push(objects[obj]);
                    }
                }
            }
            return group;
        },

        /**
        * Returns groupId of object by id
        * @param {id} id.
        */   
        getObjectGroupIdById: function (id) {
            var objects = self.canvas.getObjects();

            for (var obj in objects) {
                if (objects.hasOwnProperty(obj)) {
                    if (objects[obj].id === id) {
                        return objects[obj].groupId;
                    }
                }
            }

            return null;
        },

        /**
        * Returns all takeoff of the provided types
        * @param {types} string array of types.
        */
        getAllCountedTakeoffByGroupTypes: function (types) {
            var objects = self.canvas.getObjects();
            var group = [];

            for (var obj in objects) {
                if (objects.hasOwnProperty(obj)) {
                    if (objects[obj].type !== 'circleReview' && types.includes(objects[obj].groupType)) {
                        group.push(objects[obj]);
                    }
                }
            }

            return group;
        },

        /**
        * Returns a single object by id
        * @param {id} string id.
        */
        getAnnotationById: function (id) {
            var objects = self.canvas.getObjects();
            for (var obj in objects) {
                if (objects.hasOwnProperty(obj)) {
                    if (objects[obj].id === id) {
                        return (objects[obj]);
                    }
                }
            }

            return null; // if not found instead of returning an empty array
        },
      
    };

    return self;
}(MEPCanvas || {}));
