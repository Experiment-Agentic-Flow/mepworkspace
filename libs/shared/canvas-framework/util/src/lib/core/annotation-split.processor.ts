import { ObjectUtils } from "@hcworkspace/shared/annotations/util";
import ActiveCanvas from "../+state/active-canvas";
import DataSerializer from "./data-serializer";
import Utilities from "./utilities";
import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root',
})
export class AnnotationSplitProcessor {

  constructor(
      private dataSerializer: DataSerializer,
  ) { }

  splitAnnotationGroup(event: any) {
    const objectsToSplit = event.objects;

    const location = ActiveCanvas.canvas.getPointer(event);
    if (!location) {
        return;
    }

    let group = event.group;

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

    this.dataSerializer.saveObjects(newGroup, { isNew: false });

    this.dataSerializer.saveObjects([...objectsToSplit], { isNew: false, unCount: false, notify: true, context: null });
  }

  private setNewGroupProperties(obj, newGroupId) {
    obj.groupId = newGroupId;
    delete obj.takeoffId;
    Utilities.setObjectSpecialStyle(obj);
  }
}