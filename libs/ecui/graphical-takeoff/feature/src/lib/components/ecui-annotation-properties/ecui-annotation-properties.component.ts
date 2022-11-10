import { AfterViewInit, Component, Input, OnInit, ViewChild } from '@angular/core';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { Estimate, EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { TakeoffCalculatorService } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { BsComponentModalComponent, TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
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

  @ViewChild('ecuiAnnotationPropertiesSlider') ecuiAnnotationPropertiesTab: SliderPanelComponent;
  showAnnotationDetails = false;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private translocoService: TranslocoService,
    public takeoffCalculatorService: TakeoffCalculatorService,
    private multiWindowService: MultiWindowService
  ) {}

  ngOnInit() {
    this.annotationsFacade.selectedAnnotationGroup$.subscribe((annotationGroup) => {
      this.isOpen =
          annotationGroup &&
          annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.legend &&
          annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.linkedView;

        this.annotationsFacade.toggleAnnotationDetailsPanel(this.isOpen);
        if(this.ecuiAnnotationPropertiesTab){
          this.ecuiAnnotationPropertiesTab.isOpen = this.isOpen;
        }
         
        this.showAnnotationDetails = !!annotationGroup;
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
        this.parentTabId = value.senderId;
      }
      if(value.event === "emptyItemSelected"){
        if(this.ecuiAnnotationPropertiesTab && !this.ecuiAnnotationPropertiesTab.isOpen) {
          this.isOpen = true;
          this.ecuiAnnotationPropertiesTab.isOpen = true;
        }
        this.selectedEstimateItem = undefined;
        this.showItemPicker = true;
        this.estimate = value.data;
        this.parentTabId = value.senderId;
      }
    });
  }

  ngAfterViewInit(): void {
    if(this.ecuiAnnotationPropertiesTab && !this.ecuiAnnotationPropertiesTab.isOpen) {
      this.isOpen = true;
      this.ecuiAnnotationPropertiesTab.isOpen = true;
    }
  } 

  ngOnDestroy(): void {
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
      // added below code for bugfix/MEPTW-1796, made changes to display only CL item code.
      this.itemLogic.value = this.addEstimateTakeoffItem.code;//takeoffCode ?? "";
      this.itemLogic.focused = false;
      this.selectedEstimateItem = this.addEstimateTakeoffItem.toEstimateItem(this.estimate);
      console.log("hideAddItemPopup", this.parentTabId, this.addEstimateTakeoffItem);
      const takeoffItems = event[0] as AddEstimateTakeoffItem[];
      if (takeoffItems.length) {
        // added below code for bugfix/MEPTW-1796, made changes to display only CL item code.
        takeoffItems.map((item) => {
          // item.code is string, empty or not, but not null/undefined
          const tokens = item.code.split(':');
          if (tokens.length > 1) {
            item.code = tokens[1].trim();
          }
        });
        this.estimateItemsList = takeoffItems.map((i) => i.toEstimateItem(this.estimate));
      }
    }
    else {
      this.itemLogic.focused = false;
    }
  }

  get toolTipItem() {
    return this.itemLogic.hasValue ? this.itemLogic.value : "";
  }

  addEstimateItem(){
    // let addEstimateTakeoffItems = [this.addEstimateTakeoffItem];
    // let attributeWbsTypeIds: string[] = [];
    //let event = {addEstimateTakeoffItems, attributeWbsTypeIds};
    console.log("add estimate message", this.parentTabId, this.estimateItemsList);
    this.multiWindowService.sendMessage(this.parentTabId , 'AddNewEstimateItem', this.estimateItemsList[0]);
  }
}
