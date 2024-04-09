import { Injectable } from '@angular/core';
import { FabricObject } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../+state/active-canvas';
import Selector from './selector';

@Injectable({
  providedIn: 'root',
})
export class AnnotationSelectionManager {
  selectAnnotationsByGroupIds(groupIds: string[], isExternal: boolean = false) {
    const distinctGroupIds = [...new Set(groupIds)];

    let allAnnotations: FabricObject[] = [];

    distinctGroupIds.forEach((groupId) => {
      const group = Selector.getObjectGroup(groupId);

      allAnnotations = allAnnotations.concat(group);
    });

    this.selectAnnotationsOnCanvas(allAnnotations, isExternal);
  }

  selectAnnotationsByTakeoffIds(takeoffIds: string[], isExternal: boolean = false) {
    const distinctTakeoffIds = [...new Set(takeoffIds)];

    let allTakeoffs: FabricObject[] = [];

    distinctTakeoffIds.forEach((takeoffId) => {
      const group = Selector.getObjectsByTakeoffId(takeoffId);

      allTakeoffs = allTakeoffs.concat(group);
    });

    this.selectAnnotationsOnCanvas(allTakeoffs, isExternal);
  }

  private selectAnnotationsOnCanvas(canvasAnnotations: FabricObject[], isExternal: boolean) {
    const objectsToSelect = canvasAnnotations.filter((obj) => obj.selectable);

    if (objectsToSelect.length < 1) {
      ActiveCanvas.canvas.discardActiveObject();
      return;
    }

    const activeSelection = new fabric.ActiveSelection(objectsToSelect, { canvas: ActiveCanvas.canvas });
    // is triggered 'selection:created' fabric canvas event
    ActiveCanvas.canvas.setActiveObject(activeSelection, { isExternal } as any);

    ActiveCanvas.canvas.requestRenderAll();
  }
}
