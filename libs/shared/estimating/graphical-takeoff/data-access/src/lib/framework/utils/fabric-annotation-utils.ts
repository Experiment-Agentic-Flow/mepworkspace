import { inject, Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { FabricAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';

@Injectable({
  providedIn: 'root',
})
export class FabricAnnotationUtils {
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly fabricAnnotationConverter = inject(FabricAnnotationConverter);

  setCurrentAnnotationGroup(objects: FabricAnnotation[]) {
    if (objects.length > 0) {
      const currentGroup = this.fabricAnnotationConverter.toAnnotationGroups(objects)[0];
      this.annotationsApi.setCurrentAnnotationGroup(currentGroup);
    } else {
      this.annotationsApi.resetCurrentAnnotationGroup();
    }
  }
}
