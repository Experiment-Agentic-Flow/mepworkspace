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
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { TranslocoService } from '@jsverse/transloco';
import { Guid } from 'guid-typescript';
import { firstValueFrom } from 'rxjs';
import { FabricExtensionsConnectImageCache } from '../framework/extensions/fabric.extensions.connect-image.cache';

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
    private fabricExtensionsConnectImageCache: FabricExtensionsConnectImageCache,
    private imageService: ImageService,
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

    const groupId = Guid.create().toString();
    const cachedImg = await this.imageService.loadImageFromFile(file);

    await this.setPendingAnnotationGroup(groupId, cachedImg);

    const connectFileId = await this.uploadFileToConnect(file);
    if (!connectFileId) {
      this.annotationsFacade.discardPendingAnnotationGroup(groupId);
      return;
    }

    this.commitPendingAnnotationGroup(groupId, connectFileId, cachedImg);
  }

  private async setPendingAnnotationGroup(groupId: string, cachedImg: HTMLImageElement) {
    const drawing = await firstValueFrom(this.drawingsFacade.selectedDrawing$);
    const drawingId = drawing?.id;
    const estimateId = await firstValueFrom(this.estimatesFacade.selectedEstimateId$);
    const styleId = await firstValueFrom(this.stylesFacade.activeStyleId$);
    const layerId = await firstValueFrom(this.layersFacade.activeLayerId$);
    const order = (await firstValueFrom(this.annotationsFacade.maxOrder$)) + 1;

    const pendingConnectFileId = `pending_${groupId}`;
    this.fabricExtensionsConnectImageCache.storeImageInCache(pendingConnectFileId, cachedImg);

    const annotationGroup: AnnotationGroup<ImageAnnotation> = {
      drawingId,
      estimateId,
      estimateLineItemId: null,
      id: groupId,
      order,
      annotations: [
        {
          angle: 0,
          connectFileId: pendingConnectFileId,
          drawingId,
          groupId: groupId,
          groupType: AnnotationGroupType.image,
          hidden: false,
          id: groupId,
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
    this.annotationsFacade.setPendingAnnotationGroup(annotationGroup);
    return cachedImg;
  }

  private async uploadFileToConnect(file: File) {
    const imageFileName =
      file.name.substring(0, file.name.lastIndexOf('.')) +
      ' ' +
      new Date().getTime() +
      file.name.substring(file.name.lastIndexOf('.'));
    const imageFile: File = new File([file], imageFileName);

    const connectFileId = await this.projectFilesFacade.uploadFileToFolderByName(imageFile, this.IMAGES_FOLDER_NAME);

    return connectFileId;
  }

  private commitPendingAnnotationGroup(groupId: string, connectFileId: string, cachedImg: HTMLImageElement) {
    this.fabricExtensionsConnectImageCache.storeImageInCache(connectFileId, cachedImg);

    this.annotationsFacade.commitPendingAnnotationGroupById(groupId, (pendingGroup) => {
      const group = pendingGroup as AnnotationGroup<ImageAnnotation>;
      group.annotations[0].connectFileId = connectFileId;
    });
  }

  private isFileExtensionAccepted(file: File): boolean {
    const fileExtension = file.name.split('.').pop().toLowerCase();
    return this.acceptedFilesExtensions.includes('.' + fileExtension);
  }
}
