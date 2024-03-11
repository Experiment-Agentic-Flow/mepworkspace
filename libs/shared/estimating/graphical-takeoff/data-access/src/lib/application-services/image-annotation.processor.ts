import { Injectable } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  ImageAnnotation,
  LATEST_ANNOTATION_VERSION,
} from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ImageAnnotationProcessor {
  readonly IMAGES_FOLDER_NAME = 'Images';
  readonly acceptedFilesExtensions: string[] = ['.png', '.jpg', '.jpeg'];

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private layersFacade: LayersFacade,
    private mepToastService: MepToastService,
    private projectFilesFacade: ProjectFilesFacade,
    private stylesFacade: StylesFacade,
    private translocoService: TranslocoService
  ) {}

  async createImageAnnotation(file: File) {
    if (!this.isFileExtensionAccepted(file)) {
      this.mepToastService.warning(
        this.translocoService.translate('graphicalTakeoffDataAccess.uploadImagesToConnect.acceptedImageTypes')
      );
      return;
    }

    const drawing = await firstValueFrom(this.drawingsFacade.selectedDrawing$);
    const drawingId = drawing?.id;
    const estimateId = await firstValueFrom(this.estimatesFacade.selectedEstimateId$);
    const styleId = await firstValueFrom(this.stylesFacade.activeStyleId$);
    const layerId = await firstValueFrom(this.layersFacade.activeLayerId$);
    const imageFileName =
      file.name.substring(0, file.name.lastIndexOf('.')) +
      ' ' +
      new Date().getTime() +
      file.name.substring(file.name.lastIndexOf('.'));
    const imageFile: File = new File([file], imageFileName);

    const connectFileId = await this.projectFilesFacade.uploadFileToFolderByName(imageFile, this.IMAGES_FOLDER_NAME);
    if (!connectFileId) {
      return;
    }

    const guid = Guid.create().toString();
    const annotationGroup: AnnotationGroup<ImageAnnotation> = {
      drawingId,
      estimateId,
      estimateLineItemId: null,
      id: guid,
      annotations: [
        {
          connectFileId,
          drawingId,
          groupId: guid,
          groupType: AnnotationGroupType.image,
          hidden: false,
          id: guid,
          layerId,
          left: 0,
          locked: false,
          opacity: 1,
          originX: 'center',
          originY: 'center',
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 0,
          styleId,
          top: 0,
          type: AnnotationType.connectImage,
          version: LATEST_ANNOTATION_VERSION,
          visible: true,
        },
      ],
    };
    this.annotationsFacade.saveNonTakeoffAnnotations(annotationGroup);
  }

  private isFileExtensionAccepted(file: File): boolean {
    const fileExtension = file.name.split('.').pop().toLowerCase();
    return this.acceptedFilesExtensions.includes('.' + fileExtension);
  }
}
