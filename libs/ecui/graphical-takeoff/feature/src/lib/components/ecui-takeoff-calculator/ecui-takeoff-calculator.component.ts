import { Component, Input, Output, EventEmitter, OnInit, ViewChild } from '@angular/core';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { Estimate, EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { TakeoffCalculatorComponent, TakeoffCalculatorResult, TakeoffCalculatorService, TakeoffQuantityResultKey, GraphicalTakeoffUtils, AnnotationsChange } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { BsComponentModalComponent, TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { TranslocoService } from '@ngneat/transloco';
import { Message, MultiWindowService } from 'ngx-multi-window';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service'

const { GROUP_TYPE } = AnnotationsConstants;

//Note: This component used as template child of existing annotation properties
@Component({
  selector: 'ecui-takeoff-calculator',
  templateUrl: './ecui-takeoff-calculator.component.html',
  styleUrls: ['./ecui-takeoff-calculator.component.scss'],
})
export class EcuiTakeoffCalculatorComponent implements OnInit {
  @ViewChild("estimateAddItemPopup") estimateAddItemPopup: BsComponentModalComponent;

  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;
  @Input() showPointText = false;
  @Input() isIsometric = false;
  @Input() showAddersElevation = false;
  @Input() selectedEstimateItem: EstimateItem;
  @Input() unitByCodeRepository: RepositoryByKey<UnitWithCode>;
  @Output() isInvalidLink = new EventEmitter<boolean>();
  @Output() onSelectedAnnotationGroup = new EventEmitter<AnnotationGroup>();

  private readonly unsubscribe$ = new Subject();

  estimate: Estimate;  
  showOnlyTakeoffCalc = false;
  showItemPicker = false;

  variableKey = 'variable';
  itemLogic: TextInputLogic = new TextInputLogic();
  showAddItemScreen: boolean;
  parentTabId: string;
  estimateItemsList: EstimateItem[];
  addEstimateTakeoffItem: AddEstimateTakeoffItem;
  estimateItemAddInProgress = false;
  selectedAnnotationGroup: AnnotationGroup;
  keepAnnotationSelected: boolean;

  @ViewChild('ecuiAnnotationPropertiesTakeoff') takeoffCalculator: TakeoffCalculatorComponent;
  showAnnotationDetails = false;

  constructor(
    public stateService: StateService,
    private translocoService: TranslocoService,
    public takeoffCalculatorService: TakeoffCalculatorService,
    private canvasManager: CanvasManager,
    private multiWindowService: MultiWindowService
  ) { }

  ngOnInit() {
    this.stateService.selectedAnnotationGroup$.pipe(takeUntil(this.unsubscribe$)).subscribe((annotationGroup) => {
      //selected annotation is cleared(undefined) on updating annotation during linking process. Do not update the undefined annotation details 
      if (!this.keepAnnotationSelected) {
        this.selectedAnnotationGroup = annotationGroup;
        this.showAnnotationDetails = !!annotationGroup;
        this.onSelectedAnnotationGroup.emit(this.selectedAnnotationGroup);
      }
      if ((this.estimateItemAddInProgress || this.keepAnnotationSelected) && this.selectedAnnotationGroup && !annotationGroup) {
        this.selectAnnotationAndValue();
      }
    });

    this.multiWindowService.onMessage().subscribe((value: Message) => {
      if (value.event === "estimateItemSelected") {
        this.showOnlyTakeoffCalc = true;
        this.showItemPicker = false;
        this.keepAnnotationSelected = false;
        this.parentTabId = value.senderId;
        localStorage.setItem(value.data?.estimateId + "-parentTabId", this.parentTabId);
      }
      if (value.event === "emptyItemSelected") {
        this.keepAnnotationSelected = false;
        this.onEmptyEstimateItemSelected(value);
      }
      if (value.event === "estimateItemAddedSuccessfully") {
        if (this.estimateItemAddInProgress && this.selectedAnnotationGroup) {
          this.keepAnnotationSelected = true;
          this.selectAnnotationAndValue();
        }
        this.estimateItemAddInProgress = false;
      }
    });

    let isEmptyEstimateItemSelected = JSON.parse(localStorage.getItem("emptyItemSelected"));
    if (isEmptyEstimateItemSelected) {
      this.onEmptyEstimateItemSelected();
    }

    if (this.takeoffCalculatorService) {
      this.takeoffCalculatorService.changes$.subscribe((change) => {
        if (change)
          this.processTakeoffCalculatorServiceChange(change.key, change.value);
      });    
    }
  }

  ngOnDestroy(): void {
    this.stateService.clearSelectedAnnotationGroup();
    this.unsubscribe$.next();
  }

  onAdd(results: TakeoffCalculatorResult) {
    this.takeoffCalculatorService.clear(TakeoffQuantityResultKey.Add);

    this.takeoffCalculatorService.store(TakeoffQuantityResultKey.Add, results);
  }

  onSubtract(results: TakeoffCalculatorResult) {
    this.takeoffCalculatorService.clear(TakeoffQuantityResultKey.Subtract);

    this.takeoffCalculatorService.store(TakeoffQuantityResultKey.Subtract, results);
  }

  onReplacePass(results: TakeoffCalculatorResult) {
    this.takeoffCalculatorService.clear(TakeoffQuantityResultKey.ReplacePass);

    this.takeoffCalculatorService.store(TakeoffQuantityResultKey.ReplacePass, results);
  }

  onRemovePass(results: TakeoffCalculatorResult) {
    this.takeoffCalculatorService.clear(TakeoffQuantityResultKey.RemovePass);

    this.takeoffCalculatorService.store(TakeoffQuantityResultKey.RemovePass, results);
  }

  public processTakeoffCalculatorServiceChange(key: string, value: any) {
    if (key === TakeoffQuantityResultKey.AnnotationsChanged) {
      if (value) {
        let changes: AnnotationsChange[];
        if (typeof value === "string")
          changes = JSON.parse(value) as AnnotationsChange[];
        else
          changes = value;

        if (Array.isArray(changes)) {
          GraphicalTakeoffUtils.annotationsChanged(this.stateService, changes);
        }
      }
    }
  }
  
  showAddItemPopup() {
    if (this.estimateAddItemPopup) {
      this.showAddItemScreen = true;

      this.estimateAddItemPopup.show();
      if (!this.itemLogic.focused) {
        this.itemLogic.focused = true;
      }

    }
  }

  hideAddItemPopup(event: [AddEstimateTakeoffItem[], string[]], type: string) {
    if (this.estimateAddItemPopup) {
      // Hide it first or it'll cover busy spinner
      this.estimateAddItemPopup.hide();
    }

    if (type === "ok") {
      const addEstimateTakeoffItems = event[0] as AddEstimateTakeoffItem[];
      this.addEstimateTakeoffItem = addEstimateTakeoffItems[0];
      this.itemLogic.value = this.addEstimateTakeoffItem.description;
      this.itemLogic.focused = false;
      this.selectedEstimateItem = this.addEstimateTakeoffItem.toEstimateItem(this.estimate);
    }
    else {
      this.itemLogic.focused = false;
    }
  }

  get toolTipItem() {
    return this.itemLogic.hasValue ? this.itemLogic.value : "";
  }

  // TODO: DineshDanDiscuss
  addEstimateItem(isLinked: boolean) {
    this.keepAnnotationSelected = isLinked;
    if (this.showItemPicker && isLinked) {
      this.showItemPicker = false;
      this.multiWindowService.sendMessage(this.parentTabId, 'AddNewEstimateItem', { "costLibraryItemId": this.addEstimateTakeoffItem.id, "costLibraryId": this.addEstimateTakeoffItem.costLibraryId, "costCenterId": this.addEstimateTakeoffItem.costCenterId });
      this.estimateItemAddInProgress = true;
    }
  }

  onEmptyEstimateItemSelected(value?: Message) {
    this.selectedEstimateItem = undefined;
    this.showItemPicker = true;

    this.itemLogic = new TextInputLogic();
    if (value) {
      this.estimate = value.data;
      this.parentTabId = value.senderId;
      localStorage.setItem(this.estimate?.id + "-parentTabId", this.parentTabId);
    }
    else {
      // TODO: Fix - you canot just pass around a whole estimate as JSON!
      this.estimate = JSON.parse(localStorage.getItem("estimate"));
      this.parentTabId = localStorage.getItem(this.estimate.id + "-parentTabId");
    }
  }

  setInvalidLink(isInvalid: boolean) {
    this.isInvalidLink.emit(isInvalid);
  }

  selectAnnotationAndValue() {
    this.canvasManager.selectObjectsByGroupId(this.selectedAnnotationGroup.id, true);
    if(this.takeoffCalculator){
      let linkedVariable = this.takeoffCalculator.variablesList.find(v => v.id === this.takeoffCalculator.linkedVariable?.id);
      if (linkedVariable?.linked) {
        linkedVariable?.textInputLogic.setValueDirect(this.takeoffCalculator.linkedVariableAnnotationValue);
      }
    }

  }
}
