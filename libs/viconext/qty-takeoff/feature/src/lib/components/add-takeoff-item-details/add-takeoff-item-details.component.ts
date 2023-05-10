import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { Guid } from 'guid-typescript';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { TranslocoService } from '@ngneat/transloco';
import { ItemType } from '@hcworkspace/viconext/qty-takeoff/model';

@Component({
  selector: 'mep-add-takeoff-item-details',
  templateUrl: './add-takeoff-item-details.component.html',
  styleUrls: ['./add-takeoff-item-details.component.scss'],
})
export class AddTakeoffItemDetailsComponent implements OnInit, OnDestroy {
  @ViewChild('itemDetails') itemDetails;

  @Input() takeoffItemForm: FormGroup;
  @Input() showBusy = false;
  @Input() isOpen: boolean;

  @Output() takeoffCommitSuccess = new EventEmitter();
  @Output() takeoffCancelled = new EventEmitter();
  @Output() descriptionChanged = new EventEmitter();

  dataSource: DataSource;
  selectedItemType: ItemType;
  itemTypes: ItemType[];

  readonly itemDetailsForm = this.formBuilder.group(
    {
      description: new FormControl<string>(''),
      itemType: new FormControl()
    }
  );
  
  private withoutEmit = { emitEvent: false };
  readonly formControlName = 'takeoffItemDetails';
  isItemTypeDropdownOpened = false;
  
  activeDrawing = null;
  selectedEstimateId: string;
  isSubmitted = false;
  currentAnnotation: any;
  userId: string;
  userName: string;
  shouldSaveAnnotation: boolean = false;
  isSubmitDisabled = true;

  //For graphical takeoff need to create id for annotation mapping
  private estimateLineItemId = Guid.create().toString();
  private unsubscribe = new Subject();

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService
  ) {
    this.itemTypes = [
      {
        id: '1',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.manual'),
      },
      {
        id: '2',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.beamProfiled'),
      },
      {
        id: '3',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.beamRectangular'),
      },
      {
        id: '4',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.cableTray'),
      },
      {
        id: '5',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.cableTrayFitting'),
      },
      {
        id: '6',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.columnProfiled'),
      },
      {
        id: '7',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.columnRectangular'),
      },
      {
        id: '8',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.curtainWall'),
      },
      {
        id: '9',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.curtainWallFrame'),
      },
      {
        id: '10',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.curtainWallPanel'),
      },
      {
        id: '11',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.door'),
      },
      {
        id: '12',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.ductFitting'),
      },
      {
        id: '13',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.ductRectangular'),
      },
      {
        id: '14',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.ductRound'),
      },
      {
        id: '15',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.equipment'),
      },
      {
        id: '16',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.lightFixture'),
      },
      {
        id: '17',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.object'),
      },
      {
        id: '18',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.opening'),
      },
      {
        id: '19',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.pipeAndConduit'),
      },
      {
        id: '20',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.pipeFitting'),
      },
      {
        id: '21',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.railing'),
      },
      {
        id: '22',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.rebar'),
      },
      {
        id: '23',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.roof'),
      },
      {
        id: '24',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.room'),
      },
      {
        id: '25',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.slab'),
      },
      {
        id: '26',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.stair'),
      },
      {
        id: '27',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.surface'),
      },
      {
        id: '28',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.wall'),
      },
      {
        id: '29',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.window'),
      },
    ];
    console.log("=======================")
   }

  ngOnInit() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.itemTypes,
      }),
    });
    this.takeoffItemForm.addControl(this.formControlName, this.itemDetailsForm, this.withoutEmit);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  public get description() {
    return this.itemDetailsForm.get('description') || null;
  }

  onItemTypeChanged(selectedId: string ) {
    console.log("item type change", selectedId);
    this.selectedItemType = this.itemTypes.find(item => item.id == selectedId);
    this.isItemTypeDropdownOpened = false;

    if(this.description && this.selectedItemType){
      this.isSubmitDisabled = false;
    }
  }

  onDescriptionChanged($event) {
    if(this.description && this.selectedItemType){
      this.isSubmitDisabled = false;
    }
    this.descriptionChanged.emit($event);
  }

  onCancelButtonClicked() {
    this.cancelTakeoff();
  }

  onSliderCloseButtonClicked() {
    this.cancelTakeoff();
  }

  onSubmit() {
    this.isSubmitted = true;
  }

  private cancelTakeoff() {
    this.takeoffCancelled.emit();
    this.resetPanel();
    this.closePanel();
  }

  private closePanel() {
    this.isOpen = false;
  }

  private resetPanel() {
    this.isSubmitted = false;
    this.showBusy = false;
    this.itemDetailsForm.reset();
  }


  // private formatSizes(sizeOne, sizeTwo, sizeThree) {
  //   let sizesFormat = null;
  //   if (sizeOne) {
  //     sizesFormat = sizeOne;
  //   }
  //   if (sizeTwo) {
  //     sizesFormat = sizesFormat + 'x' + sizeTwo;
  //   }
  //   if (sizeThree) {
  //     sizesFormat = sizesFormat + 'x' + sizeThree;
  //   }
  //   return sizesFormat;
  // }

  // private generateLineItem(): EstimateLineItem {
  //   const { sizeOne, sizeTwo, sizeThree, catalogNumber, description, itemType, manufacturer, material, measureType } =
  //     this.itemDetailsForm.value;

  //   const sizesDisplayValue = this.formatSizes(sizeOne, sizeTwo, sizeThree);

  //   const {
  //     labor: { labor, totalLabor: laborTotal },
  //     price: { price, totalPrice: priceTotal },
  //     priceUnit,
  //     laborUnit,
  //     quantity,
  //     priceLaborUnitDisplayValue,
  //   } = this.priceLaborQuantity;

  //   const discountMultiplier = 1.0;

  //   return {
  //     annotationGroupId: this.annotationGroupId,
  //     catalog: Catalog.Custom,
  //     catalogNumber,
  //     itemDescription: description,
  //     discountMultiplier: discountMultiplier,
  //     drawingId: this.activeDrawing?.id ?? this.selectedEstimateId,
  //     drawingName: this.activeDrawing?.name,
  //     estimateId: this.selectedEstimateId,
  //     id: this.estimateLineItemId,
  //     itemId: null,
  //     itemType,
  //     labor,
  //     laborTotal,
  //     manufacturer,
  //     material,
  //     measureType,
  //     netPrice: price * discountMultiplier,
  //     origin: Origin.Manual,
  //     priceQuantity: priceUnit,
  //     laborQuantity: laborUnit,
  //     priceTotal,
  //     sizeString: sizesDisplayValue,
  //     sizes: [sizeOne, sizeTwo, sizeThree],
  //     unitPrice: price,
  //     quantity: quantity,
  //     wbsMetadata: {},
  //     isAssembly: false,
  //   };
  // }


}
