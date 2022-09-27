import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { Observable, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DrawingsCanvasBaseComponent } from '@hcworkspace/shared/estimating/annotations/feature';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';

@Component({
  selector: 'mep-ecui-graphical-takeoff',
  templateUrl: './ecui-graphical-takeoff.component.html',
  styleUrls: ['./ecui-graphical-takeoff.component.scss'],
})
export class EcuiGraphicalTakeoffComponent implements OnInit, OnDestroy, AfterViewInit {
  readonly unsubscribe = new Subject();
  isSpinnerVisible: boolean;
  @ViewChild('canvasBase') canvasBase: DrawingsCanvasBaseComponent;
  unitByCodeRepository = new RepositoryByKey<UnitWithCode>('code');
  isAnnotationPropertiesOpen$: Observable<boolean>;

  selectedEstimateItem: EstimateItem;
  constructor(
    private stateService: StateService,
    private annotationsFacade: AnnotationsFacade,
    public readonly unitRepository: UnitRepository
  ) {}

  ngOnInit(): void {
    this.stateService.cancelCurrentTakeoff();

    this.unitRepository.getUnits().subscribe((units) => {
      this.unitByCodeRepository = this.unitRepository.getRepositoryByKey();

      this.stateService.selectedEstimateItem$.subscribe((selectedEstimateItem: any) => {
        if (selectedEstimateItem) {
          this.selectedEstimateItem = selectedEstimateItem;
        }
      });
    });
  }

  ngAfterViewInit(): void {
    this.isAnnotationPropertiesOpen$ = this.canvasBase?.isAnnotationPropertiesOpen$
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
    this.unsubscribe.next();
  }

  onAnnotationPropertiesCancelled() {
    this.canvasBase?.isAnnotationPropertiesOpen.next(false);
  }
}
