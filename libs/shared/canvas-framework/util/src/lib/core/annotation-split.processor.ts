import { ObjectUtils } from "@hcworkspace/shared/annotations/util";
import ActiveCanvas from "../+state/active-canvas";
import DataSerializer, { SaveType } from "./data-serializer";
import Utilities from "./utilities";
import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root',
})
export class AnnotationSplitProcessor {

  constructor(
      private dataSerializer: DataSerializer,
      private utilities: Utilities
  ) { }

  splitAnnotationGroup(event: any) {
    if (!event){
      return;
    }

    const objectsToSplit = event.objects;
    if (!objectsToSplit || objectsToSplit.length < 1){
      return;
    }

    const location = ActiveCanvas.canvas.getPointer(event);
    if (!location) {
        return;
    }

    const group = event.group;
    if (!group || group.length < 1){
      return;
    }

    if (group[0].groupType === 'connectedLine') {
    // Split code for connected line to implement
    } else {
        this.splitPointGroup(objectsToSplit, group);
    }
  }

  private splitPointGroup(objectsToSplit, group) {
    const newGroupId = ObjectUtils.generateGuid();
    const newGroup = [];

    group.forEach(obj => {
        if (!objectsToSplit.includes(obj)) {
            this.setNewGroupProperties(obj, newGroupId);
            newGroup.push(obj);
        }
    });

    //Only save if there is both an original group that was split and a new group that denotes what anootations were split
    if (newGroup.length > 0){
      this.dataSerializer.saveObjectsAsTransaction([...objectsToSplit,...newGroup], { isNew: false, unCount: false, notify: true, context: null, saveType: SaveType.split });
    }
  }

  private setNewGroupProperties(obj, newGroupId) {
    obj.groupId = newGroupId;
    delete obj.takeoffId;
    this.utilities.setObjectSpecialStyle(obj);
  }
}