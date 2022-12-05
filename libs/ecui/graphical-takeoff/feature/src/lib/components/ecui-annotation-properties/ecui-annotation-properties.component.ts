import { AfterViewInit, Component, Input, Output, EventEmitter, OnInit, ViewChild } from '@angular/core';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { Estimate, EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { TakeoffCalculatorComponent, TakeoffCalculatorService } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { BsComponentModalComponent, TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoService } from '@ngneat/transloco';
import { Message, MultiWindowService } from 'ngx-multi-window';
import { Observable, of, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

const { GROUP_TYPE } = AnnotationsConstants;

@Component({
  selector: 'mep-ecui-annotation-properties',
  templateUrl: './ecui-annotation-properties.component.html',
  styleUrls: ['./ecui-annotation-properties.component.scss'],
})
export class EcuiAnnotationPropertiesComponent implements OnInit, AfterViewInit {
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

  private readonly unsubscribe$ = new Subject();
  isOpen = false;

  estimate: Estimate;
  canApplyFillColor$: Observable<boolean>;
  canApplyOutlineColor$: Observable<boolean>;
  canApplyLineColor$: Observable<boolean>;
  getLineLabel$: Observable<string>;
  showOnlyTakeoffCalc = false;
  showItemPicker = false;
  takeoffQuantityResultKey = 'takeoffQuantityResult';
  variableKey = 'variable';
  itemLogic: TextInputLogic = new TextInputLogic();
  showAddItemScreen: boolean;
  parentTabId: string;
  estimateItemsList: EstimateItem[];
  addEstimateTakeoffItem: AddEstimateTakeoffItem;
  estimateItemAddInProgress = false;
  selectedAnnotationGroup: AnnotationGroup;
  keepAnnotationSelected: boolean;

  @ViewChild('ecuiAnnotationPropertiesSlider') ecuiAnnotationPropertiesTab: SliderPanelComponent;
  @ViewChild('ecuiAnnotationPropertiesTakeoff') takeoffCalculator: TakeoffCalculatorComponent;
  showAnnotationDetails = false;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private translocoService: TranslocoService,
    public takeoffCalculatorService: TakeoffCalculatorService,
    private canvasManager: CanvasManager,
    private multiWindowService: MultiWindowService
  ) {}

  ngOnInit() {
    this.annotationsFacade.selectedAnnotationGroup$.pipe(takeUntil(this.unsubscribe$)).subscribe((annotationGroup) => {
      this.isOpen =
          annotationGroup &&
          annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.legend &&
          annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.linkedView;

        this.annotationsFacade.toggleAnnotationDetailsPanel(this.isOpen);
        if(this.ecuiAnnotationPropertiesTab){
          this.ecuiAnnotationPropertiesTab.isOpen = this.isOpen;
        }
        //selected annotation is cleared(undefined) on updating annotation during linking process. Do not update the undefined annotation details 
        if(!this.keepAnnotationSelected){
          this.selectedAnnotationGroup = annotationGroup;
          this.showAnnotationDetails = !!annotationGroup;
        }
        if((this.estimateItemAddInProgress || this.keepAnnotationSelected) && this.selectedAnnotationGroup && !annotationGroup){
          this.selectAnnotationAndValue();
        }
      });
    

    this.canApplyFillColor$ = this.annotationsFacade.annotationGroupType$.pipe(takeUntil(this.unsubscribe$),
      map((groupType) => {
        return [
          GROUP_TYPE.rectangleWorkspace,
          GROUP_TYPE.polygonWorkspace,
          GROUP_TYPE.areaAnnotation,
          GROUP_TYPE.connectedPolygon,
          GROUP_TYPE.rectangle,
          GROUP_TYPE.circle,
          GROUP_TYPE.pointGroup,
          GROUP_TYPE.connectedLine,
          GROUP_TYPE.arrow,
          GROUP_TYPE.searchResults,
        ].includes(groupType);
      })
    );

    this.canApplyOutlineColor$ = this.annotationsFacade.annotationGroupType$.pipe(takeUntil(this.unsubscribe$),
      map((groupType) => {
        return [
          GROUP_TYPE.circle,
          GROUP_TYPE.pointGroup,
          GROUP_TYPE.searchResults,
          GROUP_TYPE.connectedLine,
          GROUP_TYPE.arrow,
        ].includes(groupType);
      })
    );

    this.canApplyLineColor$ = this.annotationsFacade.annotationGroupType$.pipe(takeUntil(this.unsubscribe$),
      map((groupType: string) => {
        return [
          GROUP_TYPE.rectangleWorkspace,
          GROUP_TYPE.polygonWorkspace,
          GROUP_TYPE.areaAnnotation,
          GROUP_TYPE.connectedPolygon,
          GROUP_TYPE.rectangle,
          GROUP_TYPE.connectedLine,
          GROUP_TYPE.arrow,
          GROUP_TYPE.dimensionLine,
        ].includes(groupType);
      })
    );

    this.getLineLabel$ = this.annotationsFacade.annotationGroupType$.pipe(takeUntil(this.unsubscribe$),
      map((groupType: string) => {
        let label = this.translocoService.translate('sharedAnnotations.sidebar.line-label');

        if (
          [
            GROUP_TYPE.rectangleWorkspace,
            GROUP_TYPE.polygonWorkspace,
            GROUP_TYPE.areaAnnotation,
            GROUP_TYPE.connectedPolygon,
            GROUP_TYPE.rectangle,
          ].includes(groupType)
        ) {
          label = this.translocoService.translate('sharedAnnotations.sidebar.outline-label');
        }

        return label;
      })
    );

    this.multiWindowService.onMessage().subscribe((value: Message) => {
      if(value.event === "estimateItemSelected") {
        if(this.ecuiAnnotationPropertiesTab && !this.ecuiAnnotationPropertiesTab.isOpen) {
          this.isOpen = true;
          this.ecuiAnnotationPropertiesTab.isOpen = true;
        }
        this.showOnlyTakeoffCalc = true;
        this.showItemPicker = false;
        this.keepAnnotationSelected = false;
        this.parentTabId = value.senderId;
        localStorage.setItem(value.data?.estimateId+"-parentTabId",  this.parentTabId);
      }
      if(value.event === "emptyItemSelected"){
        this.keepAnnotationSelected = false;
        this.onEmptyEstimateItemSelected(value);
      }
      if(value.event === "estimateItemAddedSuccessfully"){
        if(this.estimateItemAddInProgress && this.selectedAnnotationGroup){
          this.keepAnnotationSelected = true;
          this.selectAnnotationAndValue();
        }
        this.estimateItemAddInProgress = false;
      }
    });
    
    let isEmptyEstimateItemSelected = JSON.parse(localStorage.getItem("emptyItemSelected"));
    if(isEmptyEstimateItemSelected){
      this.onEmptyEstimateItemSelected();
    }
  }

  ngAfterViewInit(): void {
    if(this.ecuiAnnotationPropertiesTab && !this.ecuiAnnotationPropertiesTab.isOpen) {
      this.isOpen = true;
      this.ecuiAnnotationPropertiesTab.isOpen = true;
    }
  } 

  ngOnDestroy(): void {
    this.annotationsFacade.clearSelectedAnnotationGroup();
    this.unsubscribe$.next();
  }

  onAdd(result: number) {
    this.takeoffCalculatorService.clear(this.takeoffQuantityResultKey);  
    
    let value = JSON.stringify({ resultValue: result, subtract: false });
    this.takeoffCalculatorService.store(this.takeoffQuantityResultKey, {value} );
  }

  onSubtract(result: number) {
    this.takeoffCalculatorService.clear(this.takeoffQuantityResultKey);  

    let value = JSON.stringify({ resultValue: result, subtract: true });
    this.takeoffCalculatorService.store(this.takeoffQuantityResultKey, {value} );
  }

  onPanelClosed(){
    //clear the selected annotations on closing popup using close button
    this.annotationsFacade.clearSelectedAnnotationGroup();
    this.annotationsFacade.clearSelectedAnnotationIds();
    this.ecuiAnnotationPropertiesTab.isOpen = false;
    this.isOpen = false;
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

  addEstimateItem(isLinked: boolean) {
    console.log("add est item");
    this.keepAnnotationSelected = isLinked;
    if(this.showItemPicker && isLinked){
      this.showItemPicker = false;
      this.multiWindowService.sendMessage(this.parentTabId, 'AddNewEstimateItem', { "costLibraryItemId": this.addEstimateTakeoffItem.id, "costLibraryId": this.addEstimateTakeoffItem.costLibraryId, "costCenterId": this.addEstimateTakeoffItem.costCenterId });
      this.estimateItemAddInProgress = true;
    }
  }

  onEmptyEstimateItemSelected(value?: Message){
    if(this.ecuiAnnotationPropertiesTab && !this.ecuiAnnotationPropertiesTab.isOpen) {
      this.isOpen = true;
      this.ecuiAnnotationPropertiesTab.isOpen = true;
    }
    this.selectedEstimateItem = undefined;
    this.showItemPicker = true;
   
    this.itemLogic = new TextInputLogic();
    if(value){
      this.estimate = value.data;
      this.parentTabId = value.senderId;
      localStorage.setItem(this.estimate?.id+"-parentTabId",  this.parentTabId);
    }
    else{
      // TODO: Fix - you canot just pass around a whole estimate as JSON!
      this.estimate = JSON.parse(localStorage.getItem("estimate"));
      this.parentTabId = localStorage.getItem(this.estimate.id+"-parentTabId");
    }
  }

  setInvalidLink(isInvalid: boolean) {
    this.isInvalidLink.emit(isInvalid);
  }

  selectAnnotationAndValue() {
    this.canvasManager.selectObjectsByGroupId(this.selectedAnnotationGroup.id, true);
    if(this.takeoffCalculator){
      let linkedVariable = this.takeoffCalculator.variablesList.find(v => v.id === this.takeoffCalculator.linkedVariable.id);
      if (linkedVariable?.linked) {
        linkedVariable?.textInputLogic.setValueDirect(this.takeoffCalculator.linkedVariableAnnotationValue);
      }
    }
    
  }
}
