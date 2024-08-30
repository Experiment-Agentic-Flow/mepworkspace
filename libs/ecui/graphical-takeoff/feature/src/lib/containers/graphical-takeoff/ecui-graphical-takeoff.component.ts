import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { BaseModalData, BsSimpleModalComponent, TitleBarService } from '@hcworkspace/ecui/ui-common';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ActiveCanvasService, CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { Message, MultiWindowService } from 'ngx-multi-window';
import { Subject } from 'rxjs';
import { filter, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-ecui-graphical-takeoff',
  templateUrl: './ecui-graphical-takeoff.component.html',
  styleUrls: ['./ecui-graphical-takeoff.component.scss'],
})
export class EcuiGraphicalTakeoffComponent implements OnInit, OnDestroy {
  private readonly unsubscribe = new Subject<void>();
  isSpinnerVisible: boolean;
  unlinkDetails: { itemId: string; annotationGroupId: string };
  selectedAnnotationGroup: AnnotationGroup;

  @ViewChild('annotationCantLinkModal') annotationCantLinkModal: BsSimpleModalComponent;
  @ViewChild('noAddedItemVisible') noAddedItemVisible: BsSimpleModalComponent;
  @Input() unitByCodeRepository = new RepositoryByKey<UnitWithCode>('code');
  @Input() selectedEstimateItem: EstimateItem;

  constructor(
    private stateService: StateService,
    public readonly unitRepository: UnitRepository,
    private multiWindowService: MultiWindowService,
    private canvasManager: CanvasManager,
    private graphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private activeCanvasService: ActiveCanvasService,
    private translation: TranslocoService,
    private titleBarService: TitleBarService,
    private annotationsApi: AnnotationsApi
  ) {
    this.stateService.selectedEstimate$
      .pipe(
        filter((selectedEstimate) => !!selectedEstimate),
        takeUntil(this.unsubscribe)
      )
      .subscribe((selectedEstimate) => {
        this.titleBarService.setTitleBarItem({ id: '', name: selectedEstimate.name });
      });

    this.annotationsApi.deleteLinkedGroupConfirmed$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((annotationGroupToDelete) => {
        let randomGuid = Guid.create().toString();
        let unlinkItemId = `${annotationGroupToDelete.id}_${randomGuid}`;
        this.unlinkDetails = { itemId: unlinkItemId, annotationGroupId: this.selectedAnnotationGroup.id };
        this.stateService.deleteAnnotationGroupById(this.selectedAnnotationGroup.id);
      });
  }

  ngOnInit(): void {
    this.unitRepository
      .getUnits()
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.unitByCodeRepository = this.unitRepository.getRepositoryByKey();
      });

    this.stateService.selectedEstimateItem$.pipe(takeUntil(this.unsubscribe)).subscribe((selectedEstimateItem) => {
      if (selectedEstimateItem) {
        this.selectedEstimateItem = selectedEstimateItem;
      }
    });

    this.activeCanvasService.areAnyAnnotationsLoaded$.pipe(take(2)).subscribe((loaded) => {
      if (loaded && this.selectedEstimateItem) {
        this.graphicalTakeoffApi.selectAnnotationsByTakeoffIds([this.selectedEstimateItem.takeoffId], true);
      }
    });

    this.multiWindowService
      .onMessage()
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((value: Message) => {
        this.multiWindowServiceMessageHandler(value);
      });
  }

  multiWindowServiceMessageHandler(value: Message) {
    if (value.event === 'estimateItemSelected') {
      const estimateDto = value.data as { estimateId: string; childItems: { estimateId: string }[] };
      this.selectedEstimateItem = this.getEstimateItemFromDto(estimateDto);
      this.stateService.selectEstimateItem(this.selectedEstimateItem);
      this.graphicalTakeoffApi.selectAnnotationsByTakeoffIds([this.selectedEstimateItem.takeoffId], true);
    } else if (value.event === 'estimateItemAddedNotVisible') {
      this.showNoAddedItemVisibleModal(this.noAddedItemVisible);
    }
  }

  getEstimateItemFromDto(estimateItemDto: { estimateId: string; childItems: { estimateId: string }[] }): EstimateItem {
    const estimateItem = new EstimateItem(estimateItemDto.estimateId, '');
    estimateItem.fromDto(estimateItemDto);

    if (estimateItemDto.childItems && Array.isArray(estimateItemDto.childItems)) {
      estimateItem.childItems = [];
      estimateItemDto.childItems.forEach((child) => {
        const childEstimateItem = new EstimateItem(child.estimateId, '');
        childEstimateItem.fromDto(child);
        estimateItem.childItems.push(childEstimateItem);
      });
    }

    return estimateItem;
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK_NAME; data: any }) {
    switch (e.name) {
      case CANVAS_CALLBACK_NAME.endRunCallBack: {
        this.saveAnnotationGroup(e.data);
        break;
      }
      case CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack: {
        if (e.data.length > 0) {
          this.stateService.saveAnnotationGroupsByAction(e.data);
        }
        break;
      }
    }
  }

  onCanvasLineItemAnnotationsUpdated({ annotationGroup }) {
    this.saveAnnotationGroup(annotationGroup);
  }

  saveAnnotationGroup(annotationGroup: AnnotationGroup) {
    this.stateService.saveNonTakeoffAnnotations(annotationGroup);
  }

  onToggleSpinner(value: boolean) {
    this.isSpinnerVisible = value;
  }

  ngOnDestroy(): void {
    this.stateService.clearSelectedAnnotationGroup();
    this.unsubscribe.next();
  }

  isInvalidLink(isInvalid: boolean) {
    if (isInvalid) {
      this.showAnnotationCantLinkModal(this.annotationCantLinkModal);
    }
  }

  showAnnotationCantLinkModal(modal: BsSimpleModalComponent) {
    if (modal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate('canvasSidePanel.cantLinkAnnotationTitle');
      data.paragraphs = [this.translation.translate('canvasSidePanel.cantLinkAnnotationDescription')];

      data.okText = this.translation.translate('ok');

      modal.init(data);
      modal.show();
    }
  }

  showNoAddedItemVisibleModal(modal: BsSimpleModalComponent) {
    if (modal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate('canvasSidePanel.noAddedItemIsInViewTitle');
      data.paragraphs = [this.translation.translate('canvasSidePanel.noAddedItemIsInViewDescription')];

      data.okText = this.translation.translate('ok');

      modal.init(data);
      modal.show();
    }
  }

  onSelectedAnnotationGroup(selectedAnnotationGroup: AnnotationGroup) {
    if (selectedAnnotationGroup) {
      this.selectedAnnotationGroup = selectedAnnotationGroup;
    }
  }
}
