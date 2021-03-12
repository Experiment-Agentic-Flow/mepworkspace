var MEPCanvas = (function(self) {
  /**
   * data persistence functions
   * packages annotation data and passes it out of MEP.Canvas via call backs to angular for contacting the api.
   * TODO: delete needs revisting, it's fugly
   */
  self.data = {
    /**
     * Serializes fabricjs object into a format for saving in the database.
     * @param {objectToSerialize} the object to serialize.
     * @returns {objectToSerialze}  as a JSON object
     * returns new object with rawShape in json format
     */
    serializeObject: function(objectToSerialize) {
      if (objectToSerialize.id === undefined) {
        objectToSerialize.id = self.utils.generateGuid();
      }

      return {
        id: objectToSerialize.id,
        userId: objectToSerialize.userId,
        jobId: objectToSerialize.jobId,
        jobName: objectToSerialize.jobName,
        userName: objectToSerialize.userName,
        groupId: objectToSerialize.groupId,
        groupType: objectToSerialize.groupType,
        takeoffId: objectToSerialize.takeoffId,
        takeoffItem: objectToSerialize.takeoffItem,
        workspaceId: objectToSerialize.workspaceId,
        label: objectToSerialize.label,
        locked: objectToSerialize.locked,
        ordinal: objectToSerialize.ordinal,
        rawShape: JSON.stringify(objectToSerialize),
        type: objectToSerialize.type,
        apprentice: objectToSerialize.apprentice,
        counted: objectToSerialize.counted,
        elevation: objectToSerialize.elevation,
        adder: objectToSerialize.adder,
        isoLength: objectToSerialize.isoLength,
        length: objectToSerialize.length,
        rawLength: objectToSerialize.rawLength,
        detailScale: objectToSerialize.detailScale,
        area: objectToSerialize.area,
        isIsometric: objectToSerialize.isIsometric,
        hidden: objectToSerialize.hidden,
        baseStroke: objectToSerialize.baseStroke,
        baseVertexStroke: objectToSerialize.baseVertexStroke,
        baseFill: objectToSerialize.baseFill,
        baseStrokeDashArray: objectToSerialize.baseStrokeDashArray,
        styleId: objectToSerialize.styleId,
        layer: objectToSerialize.layer,
        layerId: objectToSerialize.layerId,
        industry: objectToSerialize.industry,
        multiDrawingLink: objectToSerialize.multiDrawingLink,
        linkedView: objectToSerialize.linkedView,
        searchId: objectToSerialize.searchId
        // connectionIds: objectToSerialize.connectionIds
      };
    },
    /**
     * Serializes all fabricjs objects into a format for saving in the database.
     * @param {objectsToSerialize} the object to serialize.
     * @returns {objectsToSerialze}  as a JSON object array
     * returns new objects with rawShape in json format
     */
    serializeAllObjects: function(objectsToSerialize) {
      let objects = [];
      for (var obj in objectsToSerialize) {
        var object = self.data.serializeObject(objectsToSerialize[obj]);
        objects.push(object);
      }
      return objects;
    },
    /**
     * Saves object to the database
     * @param {objectToSave} the object to serialize.
     * @param {options} isNew, unCount, notify, context, recalcOrdinal, runEnded.
     * returns new object with rawShape in json format
     */
    //options: isNew, unCount, notify, context, recalcOrdinal, runEnded
    saveObject: function(objectToSave, options) {
      var objectsToSave = [];
      objectsToSave.push(objectToSave);
      self.data.saveObjects(objectsToSave, options);
    },

    /**
     * Saves objects to the database
     * @param {objectToSave} the object to serialize.
     * @param {options} isNew, unCount, notify, context, recalcOrdinal, runEnded.
     * returns new object with rawShape in json format
     */

    saveObjects: function(objectsToSave, options) {
      var objects = [];
      var groupCount = self.utils.getObjectGroupCounts(objectsToSave);
      for (var obj in objectsToSave) {
        if (objectsToSave.hasOwnProperty(obj)) {
          //TODO rethink adding extra behavior to save functions, it could introduce unexpected results
          var hasShadow = false;
          if (options.unCount) {
            objectsToSave[obj].counted = false;
            groupCount.countedCount--;
            self.utils.setObjectSpecialStyle(objectsToSave[obj]);
          }
          if (objectsToSave[obj].shadow) {
            objectsToSave[obj].set('shadow', null);
            hasShadow = true;
          }
          if (objectsToSave[obj].groupId === undefined) {
            objectsToSave[obj].groupId = self.utils.generateGuid();
          }

          if (options.recalcOrdinal) {
            objectsToSave[obj].ordinal = +obj + 1;
          }

          //if object is a multidrawing link we need to update the counts to update the related drawings annotation in the api
          if (objectsToSave[obj].multiDrawingLink) {
            objectsToSave[obj].multiDrawingLink.thisLength = groupCount.countedLength;
            objectsToSave[obj].multiDrawingLink.thisCount = groupCount.countedCount;
            var storedDrawingCounts = objectsToSave[obj].multiDrawingLink.allCounts;
            for (var obj2 in storedDrawingCounts) {
              if (storedDrawingCounts.hasOwnProperty(obj2)) {
                if (storedDrawingCounts[obj2].revisionId === objectsToSave[obj].drawingId) {
                  storedDrawingCounts[obj2].length = groupCount.countedLength;
                  storedDrawingCounts[obj2].count = groupCount.countedCount;
                  storedDrawingCounts[obj2].segment = groupCount.countedSegments;
                }
              }
            }
          }

          var object = self.data.serializeObject(objectsToSave[obj]);

          objects.push(object);
          //  objects.push(objectsToSave[obj]);

          if (self.renderShadows && hasShadow) objectsToSave[obj].set('shadow', new fabric.Shadow(self.utils.drawShadow(self.UNLINKED_SHADOW)));
        }
      }
      // prevent null saves
      if (objects.length > 0) self.callback({ name: self.CALLBACK.saveAnnotationsCallBack, type: "data", action: "save", data: { objects: objects, options: options, groupCount: groupCount } });
    },

    /**
     * Save objects of a specific group to the database
     * @param {objectToSave} the object to determine the group to be saved.
     * @param {options} isNew, unCount, notify, context, recalcOrdinal, runEnded.
     * returns new object with rawShape in json format
     */
    saveGroupByObject: function(objectToSave, options) {
      var objectsToSave = self.selectors.getObjectGroup(objectToSave.groupId);
      self.data.saveObjects(objectsToSave, options);
      objectsToSave.length = 0;
    },

    /**
     * Delete a group of temporary (not persisted) objects by groupId.
     * @param {groupId} group id.
     */
    deleteTemporaryObjects: function(groupId) {
      var objectsToDelete = self.selectors.getObjectGroup(groupId);
      for (var obj in objectsToDelete) {
        if (objectsToDelete.hasOwnProperty(obj)) {
          if (objectsToDelete[obj].crossPoints !== undefined) {
            self.utils.destroyObject(objectsToDelete[obj].crossPoints.line1);
            self.utils.destroyObject(objectsToDelete[obj].crossPoints.line2);
          }

          self.utils.destroyObject(objectsToDelete[obj]);
        }
      }
    },

    /**
     * Deletes an object and optional object group.
     * @param {object} object to delete.
     * @param {options} object with parameters removeGroup bool to indicate removing entire object group. hardDelete: bool passed to callback to flag object for full delete in db
     */
    deleteObject: function(object, options) {
      //helper functions for deleteObject
      function deleteObjectLines(object) {
        var objectGroup = self.selectors.getObjectGroup(object.groupId);
        if (object.connectionIds.length === 1) {
          self.utils.destroyObject(object.connections[0].line);
          self.utils.deleteLineConnections(object.connectionIds[0].lineId, objectGroup);
        }

        if (object.connectionIds.length === 2) {
          //delete and reconnect
          //remove line connection from object to next vertex (ordinal +1)
          const exitLineIdx = object.connectionIds.findIndex(x => x.attach === "start");
          const exitLineId = object.connectionIds[exitLineIdx].lineId;
          const exitLineConnectIdx = object.connections.findIndex(x => x.line.id === exitLineId);
          self.utils.destroyObject(object.connections[exitLineConnectIdx].line);
          self.utils.deleteLineConnections(object.connectionIds[exitLineIdx].lineId, objectGroup);
          self.utils.connectLineByOrdinal([object.connections[0]], object.ordinal + 2, objectGroup);
        }
      }

      //if tools are active get out
      if (self.tool.name === "connectedPolygon" || self.tool.name === "connectedLine") {
        return false;
      }

      // Disabled per HON-1729
      //TODO re-enable when we have clearer requirements
      // if (object.userId !== self.activeUser.id && self.activeUser.admin !== true) {
      //   self.callback({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "User Account does not have permissions to delete another users takeoff." } });
      //   return false;
      // }

      self.utils.clearCanvasTextObjects();

      if (object.groupType === "dimensionLine" || object.groupType === "arrow" || object.groupType === "connectedPolygon") removeGroup = true;

      var objectsToDelete = [];
      var objectsToSave = [];

      if (options.removeGroup === false && object.type === "line") {
        return false;
      }

      if (object.linkedView) {
        var linkedAnnotation = self.selectors.getAnnotationById(object.linkedView.targetAnnotationId);

        if (linkedAnnotation && linkedAnnotation.id) {
          //If linked annotation is on this drawing, delete it normally. if not, delete manually via API
          objectsToDelete.push(linkedAnnotation);
          self.utils.destroyObject(linkedAnnotation);
        } else {
          self.deleteRemoteAnnotationById(object.linkedView.revisionId, object.linkedView.targetAnnotationId);
        }
      }

      if (options.removeGroup === true) {
        objectsToDelete = self.selectors.getObjectGroup(object.groupId);
        for (var obj in objectsToDelete) {
          if (objectsToDelete.hasOwnProperty(obj)) {
            self.utils.destroyObject(objectsToDelete[obj]);
          }
        }
      } else {
        if (self.utils.canObjectBeDeleted(object)) {
          // handle connections
          if (object.line1Id || object.line2Id || (object.connectionIds && object.connectionIds.length > 0)) {
            if (!self.utils.isDisconnectedGroupValid(object)) {
              self.callback({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "You cannot delete a disconnected segment, press Shift+DEL to delete the whole object." } });
              return false;
            }
            deleteObjectLines(object);
          }
        } else {
          return false;
        }
      }

      var objectGroupId = object.groupId;

      objectsToDelete.push(object);
      self.utils.destroyObject(object);

      self.canvas.requestRenderAll();
      self.callback({ name: self.CALLBACK.startLoadScreenCallBack, type: "notify", data: {} });

      if (!options.removeGroup) {
        objectsToSave = self.selectors.getObjectGroup(objectGroupId);
      }

      if (objectsToSave.length > 0) {
        self.utils.selectObjectsByGroup(object.groupId);
        var updatedGroup = self.selectors.getObjectGroup(object.groupId);
        self.callback({ name: self.CALLBACK.objectsSelectedCallBack, type: "notify", data: { group: updatedGroup, isExternal: false } });
        self.data.saveObjects(updatedGroup, { isNew: false, unCount: false, notify: true, context: null, recalcOrdinal: true, originalCommand: "delete" });
      } else {
        self.callback({ name: self.CALLBACK.deleteAnnotationCallBack, type: "data", action: "delete", data: { objects: objectsToDelete, isCanvasEmpty: self.utils.isCanvasEmpty(), deletedAll: true, hardDelete: options.hardDelete } });
        self.callback({ name: self.CALLBACK.completeLoadScreenCallBack, type: "notify", data: {} });
      }

      return true;
    }
  };

  return self;
})(MEPCanvas || {});
