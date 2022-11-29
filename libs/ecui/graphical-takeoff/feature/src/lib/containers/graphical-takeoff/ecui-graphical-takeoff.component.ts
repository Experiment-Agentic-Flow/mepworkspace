import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DrawingsCanvasBaseComponent } from '@hcworkspace/shared/estimating/annotations/feature';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { Message, MultiWindowService } from 'ngx-multi-window';
import { ActiveCanvasService, CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { take, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { BsSimpleModalComponent, BaseModalData } from '@hcworkspace/ecui/ui-common';

@Component({
  selector: 'mep-ecui-graphical-takeoff',
  templateUrl: './ecui-graphical-takeoff.component.html',
  styleUrls: ['./ecui-graphical-takeoff.component.scss'],
})
export class EcuiGraphicalTakeoffComponent implements OnInit, OnDestroy {
  private readonly unsubscribe = new Subject();
  isSpinnerVisible: boolean;
  @ViewChild('canvasBase') canvasBase: DrawingsCanvasBaseComponent;
  @ViewChild('annotationCantLinkModal') annotationCantLinkModal: BsSimpleModalComponent;
  unitByCodeRepository = new RepositoryByKey<UnitWithCode>('code');

  selectedEstimateItem: EstimateItem;
  constructor(
    private stateService: StateService,
    private annotationsFacade: AnnotationsFacade,
    public readonly unitRepository: UnitRepository,
    private multiWindowService: MultiWindowService,
    private canvasManager: CanvasManager,
    private activeCanvasService: ActiveCanvasService,
    private translation: TranslocoService,
  ) {}

  ngOnInit(): void {
    this.stateService.cancelCurrentTakeoff();

    this.unitRepository.getUnits().pipe(takeUntil(this.unsubscribe)).subscribe((units) => {
      this.unitByCodeRepository = this.unitRepository.getRepositoryByKey();
    });

    this.stateService.selectedEstimateItem$.pipe(takeUntil(this.unsubscribe)).subscribe((selectedEstimateItem) => {
      console.log('graphical component redux selectedEstimateItem', selectedEstimateItem);
      if (selectedEstimateItem) {
        console.log('graphical component redux selectedEstimateItem canvasLinks ', selectedEstimateItem.canvasLinks);
        this.selectedEstimateItem = selectedEstimateItem;
      }
    });

    this.activeCanvasService.areAnyAnnotationsLoaded$.pipe(take(2)).subscribe(loaded => {
      console.log('areAnyAnnotationsLoaded$', loaded);
      if(loaded && this.selectedEstimateItem) {
        this.canvasManager.selectAllObjectsByTakeoffIds([this.selectedEstimateItem.id], true);
      }
    });

    this.multiWindowService.onMessage().pipe(takeUntil(this.unsubscribe)).subscribe((value: Message) => {
      console.log('graphical component multiWindowService value', value.data);
      if(value.event === "estimateItemSelected"){
        this.selectedEstimateItem = new EstimateItem(value.data.estimateId, '');
        this.selectedEstimateItem.fromDto(value.data);
        this.canvasManager.selectAllObjectsByTakeoffIds([value.data.id], true);
      }
    });
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK_NAME; data: any }) {
    switch (e.name) {
      case CANVAS_CALLBACK_NAME.endRunCallBack: {
        this.saveAnnotationGroup(e.data);
        break;
      }
      case CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack: {
        if (e.data.length > 0) {
          this.annotationsFacade.saveAnnotationGroupsByAction(e.data);
        }
        break;
      }
    }
  }

  onCanvasLineItemAnnotationsUpdated({ annotationGroup }) {
    this.saveAnnotationGroup(annotationGroup);
  }

  saveAnnotationGroup(annotationGroup: AnnotationGroup) {
    this.annotationsFacade.saveNonTakeoffAnnotations(annotationGroup);
  }

  onToggleSpinner(value: boolean) {
    this.isSpinnerVisible = value;
  }

  onCancelCurrentTakeoff() {
    this.stateService.cancelCurrentTakeoff();
  }

  ngOnDestroy(): void {
    this.annotationsFacade.clearSelectedAnnotationGroup();
    this.unsubscribe.next();
  }

  isInvalidLink(isInvalid: boolean) {
    if (isInvalid) {
      this.showOkModal(this.annotationCantLinkModal)
    }
  }

  showOkModal(modal: BsSimpleModalComponent) {
    if (modal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate("canvasSidePanel.cantLinkAnnotationTitle");
      data.paragraphs = [this.translation.translate("canvasSidePanel.cantLinkAnnotationDescription")];

      data.okText = this.translation.translate('ok');

      modal.init(data);
      modal.show();
    }
  }
}
