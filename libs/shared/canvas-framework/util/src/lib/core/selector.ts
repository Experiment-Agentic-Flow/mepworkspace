import ActiveCanvas from "../+state/active-canvas";
import _ from "lodash";
/**
 * Canvas object selection helpers
 * Query's canvas objects and returns objects by different ids
 */
export default class Selector {

    /**
    * returns the active object
    */
    static getActiveObject() {
        var obj = ActiveCanvas.canvas.getActiveObjects() || ActiveCanvas.canvas.getActiveObject();
        return obj ? obj : null;
    }

    /**
    * Returns a group of objects by id in ordinal order.
    * Sets active group id in active canvas state
    * @param {groupId} id.
    */
    static getObjectGroup(groupId: string) {
        ActiveCanvas.activeSelectionGroupId = "";
        var objects = ActiveCanvas.canvas.getObjects() as any; //TODO FIX ANY
        var group = [];
        for (var obj in objects) {
            if (objects.hasOwnProperty(obj)) {
                if (objects[obj].groupId === groupId) {
                    group.push(objects[obj]);
                }
            }
        }

        if(group.length > 0) ActiveCanvas.activeSelectionGroupId = groupId;

        group = _.sortBy(group, 'ordinal'); //always return groups in an ordinal order
        return group;
    }

    /**
    * Returns group of objects by takeoffId
    * @param {takeoffId} id.
    */
    static getObjectsByTakeoffId(takeoffId: string) {
        var objects = ActiveCanvas.canvas.getObjects() as any;
        var group = [];
        for (var obj in objects) {
            if (objects.hasOwnProperty(obj)) {
                if (objects[obj].takeoffId === takeoffId) {
                    group.push(objects[obj]);
                }
            }
        }
        return group;
    }

    /**
    * Returns groupId of object by id
    * @param {id} id.
    */
    static getObjectGroupIdById(id: string) {
        var objects = ActiveCanvas.canvas.getObjects() as any;

        for (var obj in objects) {
            if (objects.hasOwnProperty(obj)) {
                if (objects[obj].id === id) {
                    return objects[obj].groupId;
                }
            }
        }

        return null;
    }

    /**
    * Returns all takeoff of the provided types
    * @param {types} string[] array of types.
    */
    static getAllCountedTakeoffByGroupTypes(types: string[]) {
        var objects = ActiveCanvas.canvas.getObjects() as any;
        var group = [];

        for (var obj in objects) {
            if (objects.hasOwnProperty(obj)) {
                if (objects[obj].type !== 'circleReview' && types.includes(objects[obj].groupType)) {
                    group.push(objects[obj]);
                }
            }
        }

        return group;
    }

    /**
    * Returns a single object by id
    * @param {id} string id.
    */
    static getAnnotationById(id: string) {
        var objects = ActiveCanvas.canvas.getObjects() as any;
        for (var obj in objects) {
            if (objects.hasOwnProperty(obj)) {
                if (objects[obj].id === id) {
                    return (objects[obj]);
                }
            }
        }

        return null;
    }



}