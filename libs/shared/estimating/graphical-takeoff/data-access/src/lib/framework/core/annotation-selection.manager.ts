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

  selectAnnotationsByMeasurementIds(measurementIds: string[], isExternal: boolean = false) {
    const distinctMeasurementIds = [...new Set(measurementIds)];

    let allAnnotations: FabricObject[] = [];

    distinctMeasurementIds.forEach((measurementId) => {
      const group = Selector.getObjectsByGroupOrMultiPageId(measurementId);

      allAnnotations = allAnnotations.concat(group);
    });

    this.selectAnnotationsOnCanvas(allAnnotations, isExternal);
  }

  private selectAnnotationsOnCanvas(canvasAnnotations: FabricObject[], isExternal: boolean) {
    ActiveCanvas.canvas.discardActiveObject();

    const objectsToSelect = canvasAnnotations.filter((obj) => obj.selectable);
    if (objectsToSelect.length < 1) {
      return;
    }

    const activeSelection = new fabric.ActiveSelection(objectsToSelect, { canvas: ActiveCanvas.canvas });
    // is triggered 'selection:created' fabric canvas event
    ActiveCanvas.canvas.setActiveObject(activeSelection, { isExternal } as any);

    ActiveCanvas.canvas.requestRenderAll();
  }
}
