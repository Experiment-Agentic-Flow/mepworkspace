import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';
import {
  AddEstimateItemFromTakeoffCalculator,
  AnnotationsChange,
  GraphicalTakeoffUtils,
  PassesChange,
  TakeoffCalculatorComponent,
  TakeoffCalculatorMessageKey,
  TakeoffCalculatorResult,
  TakeoffCalculatorService,
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { BsComponentModalComponent } from '@hcworkspace/ecui/ui-common';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoService } from '@ngneat/transloco';
import { Message, MultiWindowService } from 'ngx-multi-window';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { Pass } from '@hcworkspace/ecui/shared/estimates/model';

//Note: This component used as template child of existing annotation properties
@Component({
  selector: 'ecui-takeoff-calculator',
  templateUrl: './ecui-takeoff-calculator.component.html',
  styleUrls: ['./ecui-takeoff-calculator.component.scss'],
  standalone: false
})
export class EcuiTakeoffCalculatorComponent implements OnInit {
  @ViewChild('estimateAddItemPopup') estimateAddItemPopup: BsComponentModalComponent;

  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;
  @Input() showPointText = false;
  @Input() isIsometric = false;
  @Input() showAddersElevation = false;
  @Input('selectedEstimateItem')
  set set_selectedEstimateItem(value: EstimateItemModel) {
    this.setSelectedEstimateItem(value);
  }
  @Input() unitByCodeRepository: RepositoryByKey<UnitWithCode>;
  @Output() isInvalidLink = new EventEmitter<{ value: number, unit: string, annotationUnitTypeName: string }>();
  @Output() onSelectedAnnotationGroup = new EventEmitter<AnnotationGroup>();

  selectedEstimateItem: EstimateItemModel;

  private readonly unsubscribe$ = new Subject<void>();

  showInputConsoleMessages = true;

  estimate: Estimate;
  showItemPicker = true;
  disableItemPicker = false;

  variableKey = 'variable';
  showAddItemScreen: boolean;
  parentTabId: string;
  addEstimateTakeoffItem: AddEstimateTakeoffItem;
  estimateItemAddInProgress = false;
  selectedAnnotationGroup: AnnotationGroup;
  keepAnnotationSelected: boolean;

  public itemCalculatorHeaderPrefix = '';
  public passesByNumber: { [passNumberAsString: string]: Pass };

  @ViewChild('ecuiAnnotationPropertiesTakeoff') takeoffCalculator: TakeoffCalculatorComponent;
  showAnnotationDetails = false;

  constructor(
    public stateService: StateService,
    private translocoService: TranslocoService,
    public takeoffCalculatorService: TakeoffCalculatorService,
    private graphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private multiWindowService: MultiWindowService
  ) {}

  setSelectedEstimateItem(estimateItem : EstimateItemModel) {
    this.selectedEstimateItem = estimateItem;
    this.passesByNumber = estimateItem ? estimateItem.passesByNumber : {};
  }

  ngOnInit() {
    this.stateService.selectedAnnotationGroup$.pipe(takeUntil(this.unsubscribe$)).subscribe((annotationGroup) => {
      //selected annotation is cleared(undefined) on updating annotation during linking process. Do not update the undefined annotation details
      if (!this.keepAnnotationSelected) {
        this.selectedAnnotationGroup = annotationGroup;
        this.showAnnotationDetails = !!annotationGroup;
        this.onSelectedAnnotationGroup.emit(this.selectedAnnotationGroup);
      }
      if (
        (this.estimateItemAddInProgress || this.keepAnnotationSelected) &&
        this.selectedAnnotationGroup &&
        !annotationGroup
      ) {
        this.selectAnnotationAndValue();
      }
    });

    this.multiWindowService.onMessage().subscribe((value: Message) => {
      if (value.event === 'estimateItemSelected') {
        const estimateItem = value.data as EstimateItemModel;
        this.keepAnnotationSelected = false;
        this.parentTabId = value.senderId;

        if (this.estimateHasChildWindow(estimateItem?.estimateId)) {
          this.setParentTabId(estimateItem?.estimateId);
        }
      }
      if (value.event === 'emptyItemSelected') {
        this.keepAnnotationSelected = false;
        this.onEmptyEstimateItemSelected(value);
      }
      if (value.event === 'estimateItemAddedSuccessfully') {
        if (this.estimateItemAddInProgress && this.selectedAnnotationGroup) {
          this.keepAnnotationSelected = true;
          this.selectAnnotationAndValue();
        }
        this.estimateItemAddInProgress = false;
      }
    });

    let isEmptyEstimateItemSelected = JSON.parse(localStorage.getItem('emptyItemSelected'));
    if (isEmptyEstimateItemSelected) {
      this.onEmptyEstimateItemSelected();
    }

    if (this.takeoffCalculatorService) {
      this.takeoffCalculatorService.changes$.subscribe((change) => {
        if (change) this.processTakeoffCalculatorServiceChange(change.key, change.value);
      });
    }
  }

  ngOnDestroy(): void {
    this.stateService.clearSelectedAnnotationGroup();
    this.unsubscribe$.next();
  }

  onAddToQuantity(results: TakeoffCalculatorResult) {
    this.takeoffCalculatorService.clear(TakeoffCalculatorMessageKey.Add);

    this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.Add, results);
  }

  onSubtractFromQuantity(results: TakeoffCalculatorResult) {
    this.takeoffCalculatorService.clear(TakeoffCalculatorMessageKey.Subtract);

    this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.Subtract, results);
  }

  onReplacePass(results: TakeoffCalculatorResult) {
    this.takeoffCalculatorService.clear(TakeoffCalculatorMessageKey.ReplacePass);

    this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.ReplacePass, results);
  }

  onRemovePass(results: TakeoffCalculatorResult) {
    this.takeoffCalculatorService.clear(TakeoffCalculatorMessageKey.RemovePass);

    this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.RemovePass, results);
  }

  onUpdatePass(results: TakeoffCalculatorResult) {
    this.takeoffCalculatorService.clear(TakeoffCalculatorMessageKey.UpdatePass);

    this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.UpdatePass, results);
  }

  onShowPassReview(pass: { passNumber: number; type: string }) {
    this.itemCalculatorHeaderPrefix = '';
    if (pass) {
      const key = 'passes.passReviewPrefix';
      this.itemCalculatorHeaderPrefix = this.translocoService.translate(key) + ' - ';
    }
  }

  public processTakeoffCalculatorServiceChange(key: string, value: any) {
    if (key === TakeoffCalculatorMessageKey.AnnotationsChanged) {
      if (value) {
        let changes: AnnotationsChange[];
        if (typeof value === 'string') 
          changes = JSON.parse(value) as AnnotationsChange[];
        else 
          changes = value;

        if (Array.isArray(changes)) {
          GraphicalTakeoffUtils.annotationsChanged(this.stateService, changes);
        }
      }
    } else if (key === TakeoffCalculatorMessageKey.PassesChanged) {
      if (value) {
        let changes: PassesChange;

        if (this.showInputConsoleMessages) 
          console.log('GTC Received passes A');

        if (typeof value === 'string') 
          changes = JSON.parse(value) as PassesChange;
        else 
          changes = value;

        if (
          this.selectedEstimateItem &&
          this.selectedEstimateItem.id === changes.estimateItemId &&
          changes.passesByNumber
        ) {
          if (this.showInputConsoleMessages)
            console.log('GTC Received passes B: ' + Object.keys(changes.passesByNumber).length);

          this.passesByNumber = changes.passesByNumber;
        }
      }
    }
  }

  showAddItemPopup() {
    if (this.estimateAddItemPopup) {
      this.showAddItemScreen = true;

      this.estimateAddItemPopup.show();
    }
  }

  hideAddItemPopup(event: { takeoffItems?: AddEstimateTakeoffItem[], attributeWbsTypeIds?: string[] }, confirmClicked: boolean) {
    if (this.estimateAddItemPopup) {
      // Hide it first or it'll cover busy spinner
      this.estimateAddItemPopup.hide();
    }

    if (confirmClicked && event?.takeoffItems?.length) {
      const addEstimateTakeoffItems = event.takeoffItems;
      const added = new AddEstimateItemFromTakeoffCalculator(
        addEstimateTakeoffItems[0].costLibraryId,
        addEstimateTakeoffItems[0].id,
        addEstimateTakeoffItems[0].costCenterId
      );
      this.estimateItemAddInProgress = true;

      if (!this.parentTabId) {
        const estimate = JSON.parse(localStorage.getItem('estimate'));
        this.parentTabId = localStorage.getItem(estimate?.id + '-parentTabId');
      }

      this.multiWindowService.sendMessage(this.parentTabId, 'AddNewEstimateItem', added);
    }
  }

  // TODO: DineshDanDiscuss
  // addEstimateItem(isLinked: boolean) {
  //   this.keepAnnotationSelected = isLinked;
  //   if (this.showItemPicker && isLinked) {
  //     this.showItemPicker = false;
  //     this.multiWindowService.sendMessage(this.parentTabId, 'AddNewEstimateItem', { costLibraryItemId: this.addEstimateTakeoffItem.id, costLibraryId: this.addEstimateTakeoffItem.costLibraryId, costCenterId: this.addEstimateTakeoffItem.costCenterId });
  //     this.estimateItemAddInProgress = true;
  //   }
  // }

  onEmptyEstimateItemSelected(value?: Message) {
    this.selectedEstimateItem = undefined;

    if (value) {
      this.estimate = value.data;
      this.parentTabId = value.senderId;

      if (this.estimateHasChildWindow(this.estimate?.id)) {
        this.setParentTabId(this.estimate?.id);
      }
    } else {
      // TODO: Fix - you canot just pass around a whole estimate as JSON!
      this.estimate = JSON.parse(localStorage.getItem('estimate'));
      this.parentTabId = localStorage.getItem(this.estimate.id + '-parentTabId');
    }
  }

  setInvalidLink(result: { value: number, unit: string, annotationUnitTypeName: string }) {
    this.isInvalidLink.emit(result);
  }

  selectAnnotationAndValue() {
    this.graphicalTakeoffApi.selectAnnotationsByGroupIds([this.selectedAnnotationGroup.id], true);
    if (this.takeoffCalculator) {
      let linkedVariable = this.takeoffCalculator.variablesList.find(
        (v) => v.id === this.takeoffCalculator.linkedVariable?.id
      );
      if (linkedVariable?.linked) {
        linkedVariable?.textInputLogic.setValueDirect(this.takeoffCalculator.linkedVariableAnnotationValue);
      }
    }
  }

  onSelectAnnotationGroup(event: string) {
    const annotationGroupId = event;
    this.graphicalTakeoffApi.selectAnnotationsByGroupIds([annotationGroupId], true);
  }

  estimateHasChildWindow(estimateId: string): boolean {
    let childWindow = this.multiWindowService.getKnownWindows().find((window) => window.name === estimateId);
    return !!childWindow;
  }

  setParentTabId(estimateId: string) {
    localStorage.setItem(estimateId + '-parentTabId', this.parentTabId);
  }
}
