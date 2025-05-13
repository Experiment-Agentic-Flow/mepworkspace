import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';
import { UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { BaseModalData, BsSimpleModalComponent, TitleBarService } from '@hcworkspace/ecui/ui-common';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { Message, MultiWindowService } from 'ngx-multi-window';
import { Subject } from 'rxjs';
import { filter, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';

@Component({
  selector: 'mep-ecui-graphical-takeoff',
  templateUrl: './ecui-graphical-takeoff.component.html',
  styleUrls: ['./ecui-graphical-takeoff.component.scss'],
  standalone: false,
})
export class EcuiGraphicalTakeoffComponent implements OnInit, OnDestroy {
  private readonly unsubscribe = new Subject<void>();
  isSpinnerVisible: boolean;
  unlinkDetails: { itemId: string; annotationGroupId: string };
  selectedAnnotationGroup: AnnotationGroup;

  @ViewChild('annotationCantLinkModal') annotationCantLinkModal: BsSimpleModalComponent;
  @ViewChild('noAddedItemVisible') noAddedItemVisible: BsSimpleModalComponent;

  // NOTE: No Inputs/Outputs - this component is invoked by the router

  unitByCodeRepository = new RepositoryByKey<UnitWithCode>('code');
  selectedEstimateItem: EstimateItemModel;

  constructor(
    private annotationsApi: AnnotationsApi,
    private multiWindowService: MultiWindowService,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private stateService: StateService,
    private titleBarService: TitleBarService,
    private translation: TranslocoService,
    public readonly unitRepository: UnitRepository,
    private drawingsApi: DrawingsApi,
  ) {
    this.stateService.selectedEstimate$
      .pipe(
        filter((selectedEstimate) => !!selectedEstimate),
        takeUntil(this.unsubscribe)
      )
      .subscribe((selectedEstimate) => {
        this.titleBarService.setTitleBarItem({ id: '', name: selectedEstimate.name });
      });

    this.annotationsApi.linkedAnnotationGroupsDeletionRequiresHandling$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((groupToDelete) => {
        let randomGuid = Guid.create().toString();
        let unlinkItemId = `${groupToDelete.id}_${randomGuid}`;
        this.unlinkDetails = { itemId: unlinkItemId, annotationGroupId: this.selectedAnnotationGroup.id };
        this.stateService.deleteAnnotationGroupById(this.selectedAnnotationGroup.id);
      });

    this.annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((data) => {
        this.annotationsApi.persistGroups(data);
      });

    this.drawingsApi.scaleChangeRequested$
      .pipe(
        filter((scaleChange) => !!scaleChange),
        takeUntil(this.unsubscribe)
      )
      .subscribe(({ changeScaleRequest: { scale, drawing, scaleMultiplier } }) => {
        this.drawingsApi.setScaleOnDrawing(scale, drawing, scaleMultiplier);
      });
  }

  ngOnInit(): void {
    this.unitRepository
      .getUnits()
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.unitByCodeRepository = this.unitRepository.getRepositoryByKey();
      });

    this.stateService.selectedEstimateItem$.pipe(takeUntil(this.unsubscribe)).subscribe((selectedEstimateItem: EstimateItemModel) => {
      this.selectedEstimateItem = selectedEstimateItem;
    });

    this.sharedGraphicalTakeoffApi.annotationsLoaded$.pipe(take(1)).subscribe(() => {
      if (!this.selectedEstimateItem) {
        return;
      }

      this.sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds({
        takeoffIds: [this.selectedEstimateItem.takeoffId],
        isExternal: true,
      });
    });

    this.multiWindowService
      .onMessage()
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((value: Message) => {
        this.multiWindowServiceMessageHandler(value);
      });


    // let the main window know this window is up an listening so the main window can send a 'selectedItem' message
    const estimateId = localStorage.getItem("estimateId");
    const parentTabId = localStorage.getItem(estimateId + '-parentTabId');
    this.multiWindowService.sendMessage(parentTabId, 'graphicalTakeoffInitialized', {});      
  }

  multiWindowServiceMessageHandler(value: Message) {
    if (value.event === 'selectedItem') {
      const selectedItemData: { estimateId: string, type: string, item: object} = value.data;
      if (!selectedItemData.item) {
        // blank row
        this.selectedEstimateItem = undefined;
        this.stateService.clearEstimateItem();
      } else if (selectedItemData.type === "takeoffEstimateItem") {
        this.selectedEstimateItem = selectedItemData.item as EstimateItemModel;
        this.stateService.selectEstimateItem(this.selectedEstimateItem);
        this.sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds({
          takeoffIds: [this.selectedEstimateItem.takeoffId],
          isExternal: true,
        });
      } else if (selectedItemData.type === "estimateItem") {
        // we might at some point want to distinguish between a takeoff estimate item and 
        // a regular estimate item, but for now we should ignore non-takeoff estimate items
        this.selectedEstimateItem = undefined;
        this.stateService.clearEstimateItem();
      } else {
        // ignore any other kind of item being selected
        this.selectedEstimateItem = undefined;
        this.stateService.clearEstimateItem();
      } 
    } else if (value.event === 'estimateItemAddedNotVisible') {
      this.showNoAddedItemVisibleModal(this.noAddedItemVisible);
    }
  }

  onToggleSpinner(value: boolean) {
    this.isSpinnerVisible = value;
  }

  ngOnDestroy(): void {
    this.stateService.clearSelectedAnnotationGroup();
    this.unsubscribe.next();

    this.titleBarService.clear();
  }

  isInvalidLink(result: { value: number, unit: string, annotationUnitTypeName: string }) {
    if (result.value == undefined) {
      this.showAnnotationCantLinkModal(this.annotationCantLinkModal, result.unit, result.annotationUnitTypeName);
    }
  }

  showAnnotationCantLinkModal(modal: BsSimpleModalComponent, unit: string, annotationUnitTypeName: string) {
    if (modal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate('canvasSidePanel.cantLinkAnnotationTitle');
      if (unit && annotationUnitTypeName)
        data.paragraphs = [this.translation.translate('canvasSidePanel.cantLinkAnnotationDescriptionUnitMismatch', {unit: unit, annotationUnitTypeName:  annotationUnitTypeName})];
      else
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
