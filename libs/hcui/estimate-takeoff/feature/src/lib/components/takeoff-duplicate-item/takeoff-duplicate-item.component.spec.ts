import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { EstimateLineItem, Origin } from '@hcworkspace/hcui/estimate-takeoff/model';
import { TakeoffItemBasicDetailComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { PricingLaborComponent } from '@hcworkspace/hcui/shared/ui';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { ClearButtonDirective } from '@hcworkspace/shared/legacy/ui';
import { ManageExtendedWbsComponent, WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { DrawingSelectionComponent } from '@hcworkspace/shared/drawings/feature';
import { ClearButtonDirective } from '@hcworkspace/shared/legacy/ui';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import {
  SliderPanelComponent,
  SliderPanelTestDoubleComponent
} from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxNumberBoxComponent } from 'devextreme-angular';
import { Guid } from 'guid-typescript';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffWbsBuilderService } from '../../services/takeoff-wbs-builder.service';
import { TakeoffDuplicateItemComponent } from './takeoff-duplicate-item.component';

describe('TakeoffDuplicateItemComponent', () => {
  let component: TakeoffDuplicateItemComponent;
  let fixture: ComponentFixture<TakeoffDuplicateItemComponent>;
  let splitPriceAndLaborUnitEnabledSubject: BehaviorSubject<boolean>;

  beforeEach(
    waitForAsync(() => {
      splitPriceAndLaborUnitEnabledSubject = new BehaviorSubject(false);
      const stateServiceStub = MockService(StateService, {
        currencySymbol$: of(undefined),
        customerWbsNodes$: of([]),
        splitPriceAndLaborUnitEnabled$: splitPriceAndLaborUnitEnabledSubject.asObservable(),
      });
      const estimateItemServiceStub = MockService(EstimateLineItemService, {
        getAssemblyContents() {
          return of([]);
        },
      });
      const toastServiceStub: ToastService = <any>{
        error() {},
        success() {},
      };
      const takeoffWbsBuilderServiceStub = MockService(TakeoffWbsBuilderService, {
        setWbsPropertiesForLineItem: () => {},
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
        declarations: [
          TakeoffDuplicateItemComponent,
          SliderPanelTestDoubleComponent,
          MockComponent(TakeoffItemBasicDetailComponent),
          MockComponent(PricingLaborComponent),
          MockComponent(DxNumberBoxComponent),
          MockComponent(DrawingSelectionComponent),
          MockDirective(ClearButtonDirective),
          MockComponent(ManageExtendedWbsComponent),
          MockComponent(WbsExtendedSelectionComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
          { provide: ToastService, useFactory: () => toastServiceStub },
          { provide: TakeoffWbsBuilderService, useFactory: () => takeoffWbsBuilderServiceStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
    component = fixture.componentInstance;
    component.duplicateItem = {} as any;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a translated title', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('estimateTakeoff.duplicateItem.duplicateItem', undefined, 'en')
      .and.returnValue('translated-title');

    const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
    component = fixture.componentInstance;
    component.duplicateItem = {} as any;
    component.isOpen = true;
    fixture.detectChanges();

    const panelTitle = fixture.debugElement.query(By.css('#duplicateTakeoffTitle')).nativeElement as HTMLHeadingElement;

    expect(panelTitle.textContent).toContain('translated-title');
  });

  describe('Panel visibility', () => {
    let sliderPanel: SliderPanelComponent;
    let fixture: ComponentFixture<TakeoffDuplicateItemComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = {} as any;
      component.isOpen = true;
      fixture.detectChanges();
      sliderPanel = fixture.debugElement.query(By.directive(SliderPanelComponent)).injector.get(SliderPanelComponent);
    });

    it('should show the panel when input configured as open', () => {
      fixture.componentInstance.isOpen = false;
      fixture.detectChanges();

      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      const sliderPanel = fixture.debugElement.query(By.directive(SliderPanelComponent))
        .componentInstance as SliderPanelComponent;

      expect(sliderPanel.isOpen).toBeTruthy();
    });

    it('should close the panel when input configured as NOT open', () => {
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      fixture.componentInstance.isOpen = false;
      fixture.detectChanges();

      const sliderPanel = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);

      expect(sliderPanel.isOpen).toBeFalsy();
    });

    it('should close the panel when slider panel close icon is clicked', () => {
      const component = fixture.componentInstance;
      sliderPanel.close.emit();

      expect(component.isOpen).toBeFalsy();
    });

    it('should emit that the panel open state has changed', () => {
      const component = fixture.componentInstance;
      spyOn(component.isOpenChange, 'emit');

      sliderPanel.close.emit();

      expect(component.isOpenChange.emit).toHaveBeenCalled();
    });
  });

  describe('Basic details', () => {
    it('should display the basic details of the item being duplicated', () => {
      fixture.componentInstance.isOpen = true;
      fixture.componentInstance.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
      };
      fixture.componentInstance.ngOnChanges({
        duplicateItem: { currentValue: fixture.componentInstance.duplicateItem },
      });
      fixture.detectChanges();

      const basicDetailsComponent = fixture.debugElement.query(By.directive(TakeoffItemBasicDetailComponent))
        .componentInstance as TakeoffItemBasicDetailComponent;

      expect(basicDetailsComponent.itemDetails.description).toEqual('description');
      expect(basicDetailsComponent.itemDetails.catalogNumber).toEqual('catalog-number');
      expect(basicDetailsComponent.itemDetails.size).toEqual('size');
    });
  });

  describe('Price / labor details', () => {
    it('should display the price labor details of the item being duplicated', () => {
      fixture.componentInstance.isOpen = true;
      fixture.componentInstance.duplicateItem = <any>{
        unitPrice: 1,
        priceTotal: 2,
        labor: 3,
        laborTotal: 4,
        quantity: 1,
        priceLaborUnitDisplayValue: 3,
      };
      fixture.componentInstance.ngOnChanges({
        duplicateItem: { currentValue: fixture.componentInstance.duplicateItem },
      });
      fixture.detectChanges();

      const priceLaborComponent = fixture.debugElement.query(By.directive(PricingLaborComponent))
        .componentInstance as PricingLaborComponent;
      expect(priceLaborComponent.priceLaborQuantity.price.price).toEqual(1);
      expect(priceLaborComponent.priceLaborQuantity.price.totalPrice).toEqual(2);
      expect(priceLaborComponent.priceLaborQuantity.labor.labor).toEqual(3);
      expect(priceLaborComponent.priceLaborQuantity.labor.totalLabor).toEqual(4);
      expect(priceLaborComponent.priceLaborQuantity.quantity).toEqual(1);
    });

    it('should display correct currency for the price labor details', () => {
      const stateService = TestBed.inject(StateService);
      stateService.currencySymbol$ = of('$');

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = {} as any;
      component.isOpen = true;
      fixture.detectChanges();

      const priceLaborComponent = fixture.debugElement.query(By.directive(PricingLaborComponent))
        .componentInstance as PricingLaborComponent;

      expect(priceLaborComponent.currencySymbol).toEqual('$');
    });

    it('should calculate the total price and labor while non assembly item selected for duplicating', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { isAssembly: false } as any;
      component.isOpen = true;
      fixture.detectChanges();

      const priceLaborComponent = fixture.debugElement.query(By.directive(PricingLaborComponent))
        .componentInstance as PricingLaborComponent;

      expect(priceLaborComponent.isTotalsCalculationsEnabled).toEqual(true);
    });
  });

  describe('Duplicate button', () => {
    it('should display a duplicate button with translated text', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('estimateTakeoff.duplicateItem.duplicate', undefined, 'en')
        .and.returnValue('translated-duplicate-button-text');

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = {} as any;
      component.isOpen = true;
      fixture.detectChanges();

      const duplicateButton = fixture.debugElement.query(By.css('#duplicateTakeoffButton'))
        .nativeElement as HTMLButtonElement;

      expect(duplicateButton.textContent).toContain('translated-duplicate-button-text');
    });

    it('should disable duplicate button when entered quantity is not in range', () => {
      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: 99999999999999999999999 });

      expect(component.duplicateDisabled).toBeTruthy();
    });

    it('should disable duplicate button if quantity is cleared', () => {
      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: null });

      expect(component.duplicateDisabled).toBeTruthy();
    });

    it('should enable duplicate button if entered quantity is valid', () => {
      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: 123 });

      expect(component.duplicateDisabled).toBeFalsy();
    });

    it('should duplicate estimate on duplicate button click', () => {
      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: 123 });
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      estimateItemService.duplicateEstimateLineItem = jasmine
        .createSpy('duplicateEstimateLineItem')
        .and.returnValue(of({}));
      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(estimateItemService.duplicateEstimateLineItem).toHaveBeenCalled();
    });

    it('should show translated message when an item duplication is success', () => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(ToastService);

      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: false,
        estimateId: 'estimateId',
        id: 'id',
        labor: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: 1,
        quantity: 1,
      };
      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: 123 });
      estimateLineItemService.duplicateEstimateLineItem = jasmine
        .createSpy('duplicateEstimateLineItem')
        .and.returnValue(of({}));

      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('estimateTakeoff.duplicateItem.successDuplicate', { itemDescription: 'description' } as any)
        .and.returnValue('Duplicated successfully');

      spyOn(toastService, 'success');

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(toastService.success).toHaveBeenCalledWith('Duplicated successfully');
    });

    it('should emit duplicationSuccess an item duplication is success', () => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: false,
        estimateId: 'estimateId',
        id: 'id',
        labor: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: 1,
      };
      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: 123 });
      estimateLineItemService.duplicateEstimateLineItem = jasmine
        .createSpy('duplicateEstimateLineItem')
        .and.returnValue(of({}));
      const duplicationSuccessSpy = spyOn(component.duplicationSuccess, 'emit');

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(duplicationSuccessSpy).toHaveBeenCalled();
    });

    it('should close duplicate slider when item duplication is success', () => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: false,
        estimateId: 'estimateId',
        id: 'id',
        labor: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: 1,
      };
      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: 123 });
      estimateLineItemService.duplicateEstimateLineItem = jasmine
        .createSpy('duplicateEstimateLineItem')
        .and.returnValue(of({}));
      const sliderOpenSpy = spyOn(component.isOpenChange, 'emit');

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(sliderOpenSpy).toHaveBeenCalledWith(false);
    });

    it('should NOT close duplicate slider when item duplication fails', () => {
      component.isOpen = true;
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: false,
        estimateId: 'estimateId',
        id: 'id',
        labor: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: 1,
      };
      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: 123 });
      const errorMessage = { message: 'Server error' };
      estimateLineItemService.duplicateEstimateLineItem = jasmine
        .createSpy('duplicateEstimateLineItem')
        .and.returnValue(throwError(errorMessage));
      const sliderOpenSpy = spyOn(component.isOpenChange, 'emit');

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(sliderOpenSpy).not.toHaveBeenCalled();
      expect(component.isOpen).toBeTruthy();
    });

    it('should show a translated error message when item duplication fails', () => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(ToastService);

      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: false,
        estimateId: 'estimateId',
        id: 'id',
        labor: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: 1,
      };

      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: 123 });

      const errorMessage = { message: 'Server error' };
      estimateLineItemService.duplicateEstimateLineItem = jasmine
        .createSpy('duplicateEstimateLineItem')
        .and.returnValue(throwError(errorMessage));

      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('estimateTakeoff.duplicateItem.failureDuplicate', { itemDescription: 'description' } as any)
        .and.returnValue('Duplication failed');

      spyOn(toastService, 'error');

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(toastService.error).toHaveBeenCalledWith('Duplication failed');
    });

    it('should hide spinner when an item duplication fails', () => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: false,
        estimateId: 'estimateId',
        id: 'id',
        labor: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: 1,
      };
      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: 123 });

      const errorMessage = { message: 'Server error' };
      estimateLineItemService.duplicateEstimateLineItem = jasmine
        .createSpy('duplicateEstimateLineItem')
        .and.returnValue(throwError(errorMessage));
      component.showBusy = true;
      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(component.showBusy).toBeFalsy();
    });

    it('should update the id,AnnotationGroup and origin of duplicating object before duplicating', () => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: false,
        estimateId: 'estimateId',
        id: 'id',
        labor: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: 1,
        origin: Origin.Model3D,
      };
      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: 123 });

      estimateLineItemService.duplicateEstimateLineItem = jasmine
        .createSpy('duplicateEstimateLineItem')
        .and.returnValue(of({}));
      Guid.create = jasmine.createSpy('create').and.returnValue('new id');
      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(estimateLineItemService.duplicateEstimateLineItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          annotationGroupId: null,
          id: 'new id',
          origin: Origin.Manual,
        })
      );
    });

    it('should initialize Wbs fields, set the children id with a GUID and annotationGroupId with null before duplicating', () => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);

      const workBreakdown2 = <any>{
        id: '12',
        nodeName: 'node12_test',
        treeId: 'tr12',
        treeName: 'WorkBreakdown2',
        forestId: 'forest_test',
      };
      const workBreakdown3 = <any>{
        id: '13',
        nodeName: 'node13_test',
        treeId: 'tr13',
        treeName: 'WorkBreakdown3',
        forestId: 'forest_test',
      };
      const wbsMockData = <any>[
        {
          id: '12',
          nodeName: 'node12_test',
          treeId: 'tr12',
          treeName: 'WorkBreakdown2',
        },
        {
          id: '11',
          nodeName: 'office area test',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown1',
        },
        {
          id: '13',
          nodeName: 'node13_test',
          treeId: 'tr13',
          treeName: 'WorkBreakdown3',
        },
        {
          id: '14',
          nodeName: 'level 2',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown4',
        },
      ];

      const stateService = TestBed.inject(StateService);
      stateService.customerWbsNodes$ = of(wbsMockData);
      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);

      component = fixture.componentInstance;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: false,
        estimateId: 'estimateId',
        id: 'id',
        origin: Origin.Model3D,
        workBreakdown2: workBreakdown2.nodeName,
        workBreakdown3: workBreakdown3.nodeName,
        wbsMetadata: {
          workBreakdown2: {
            nodeId: workBreakdown2.id,
            forestId: workBreakdown2.forestId,
            treeId: workBreakdown2.treeId,
          },
          workBreakdown3: {
            nodeId: workBreakdown3.id,
            forestId: workBreakdown3.forestId,
            treeId: workBreakdown3.treeId,
          },
        },
      };

      estimateLineItemService.duplicateEstimateLineItem = jasmine
        .createSpy('duplicateEstimateLineItem')
        .and.returnValue(of({}));
      Guid.create = jasmine.createSpy('create').and.returnValue('new id');
      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(estimateLineItemService.duplicateEstimateLineItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          itemDescription: 'description',
          catalogNumber: 'catalog-number',
          sizeString: 'size',
          isAssembly: false,
          estimateId: 'estimateId',
          id: 'new id',
          origin: 'Manual',
          workBreakdown2: null,
          workBreakdown3: null,
          wbsMetadata: Object({}),
          annotationGroupId: null,
          workBreakdown4: null,
          workBreakdown1: null,
        })
      );
    });
  });

  describe('Cancel button', () => {
    it('should be displayed with translated text', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('estimateTakeoff.duplicateItem.cancel', undefined, 'en')
        .and.returnValue('translated-cancel-button-text');

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = {} as any;
      component.isOpen = true;
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('#cancelDuplicateTakeoffButton'))
        .nativeElement as HTMLButtonElement;

      expect(cancelButton.textContent).toContain('translated-cancel-button-text');
    });

    it('should close the panel when clicked', () => {
      component.isOpen = true;
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('#cancelDuplicateTakeoffButton'))
        .nativeElement as HTMLButtonElement;

      cancelButton.click();
      fixture.detectChanges();

      const sliderPanel = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);

      expect(sliderPanel.isOpen).toBeFalsy();
    });

    it('should emit the panel was closed when clicked', () => {
      component.isOpen = true;
      component.isOpenChange.emit = jasmine.createSpy('emit');
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('#cancelDuplicateTakeoffButton'))
        .nativeElement as HTMLButtonElement;

      cancelButton.click();
      fixture.detectChanges();

      expect(component.isOpenChange.emit).toHaveBeenCalledWith(false);
    });

    it('should close the slider when the cancel button is clicked', () => {
      component.isOpen = true;
      fixture.detectChanges();

      component.onCancelButtonClicked();

      expect(component.isOpen).toBeFalsy();
    });
  });

  describe('Quantity', () => {
    it('should have a translated label', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('estimateTakeoff.duplicateItem.quantity', undefined, 'en')
        .and.returnValue('translated-quantity');

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;

      component.duplicateItem = {} as any;
      component.isOpen = true;
      fixture.detectChanges();

      const quantityLabel = fixture.debugElement.query(By.css('#duplicateItemQuantityLabel'))
        .nativeElement as HTMLLabelElement;

      expect(quantityLabel.innerText).toContain('translated-quantity');
    });

    it('should set duplicate item quantity to quantity text box by default', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1 } as any;
      component.isOpen = true;
      fixture.detectChanges();

      expect(component.quantity.value).toEqual(1);
    });

    it('should set the quantity on value change', () => {
      component.quantity.setValue = jasmine.createSpy('setValue');
      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: 1234 });

      expect(component.quantity.setValue).toHaveBeenCalledWith(1234);
    });

    it('should show a translated range validation error message when the value is greater than 999999999999999', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('estimateTakeoff.duplicateItem.quantityValidationRangeMessage', undefined, 'en')
        .and.returnValue('translated-quantityValidationRangeMessage');
      component.duplicateAuditTrailForm.get('quantity').markAsTouched();
      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: 99999999999999999999999 });
      fixture.detectChanges();

      const quantityErrorDiv = fixture.debugElement.query(By.css('#duplicateQuantityValidationRangeError'))
        .nativeElement as HTMLElement;

      expect(component.quantity.invalid).toBeTruthy();
      expect(quantityErrorDiv.innerText).toContain('translated-quantityValidationRangeMessage');
    });

    it('should add invlaid class to quantityNumberbox when there is a Range Validation Error', () => {
      component.duplicateAuditTrailForm.get('quantity').markAsTouched();
      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: 99999999999999999999999 });
      fixture.detectChanges();

      const quantityNumberBoxDiv = fixture.debugElement.query(By.css('#quantityInput')).nativeElement as HTMLElement;

      expect(quantityNumberBoxDiv.classList.contains('invalid')).toBeTruthy();
    });

    it('should set quantity to recalculate price and labor totals', () => {
      component.duplicateItem = <EstimateLineItem>{
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
        priceTotal: 4,
        unitPrice: 4,
        labor: 2,
        laborTotal: 2,
        quantity: 5,
      };
      fixture.detectChanges();

      const quantity = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantity.onValueChanged.emit({ value: 2 });
      fixture.detectChanges();

      const priceLabor = fixture.debugElement
        .query(By.directive(PricingLaborComponent))
        .injector.get(PricingLaborComponent);
      expect(priceLabor.priceLaborQuantity.quantity).toEqual(2);
    });

    it('should emit itemChange$ on quantity change', () => {
      component.duplicateItem = <EstimateLineItem>{
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
        priceTotal: 4,
        unitPrice: 4,
        labor: 2,
        laborTotal: 2,
        quantity: 5,
      };
      fixture.detectChanges();

      const quantity = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      const itemChangeSpy = spyOn(component.itemChange$, 'next');
      quantity.onValueChanged.emit({ value: 2 });
      fixture.detectChanges();

      expect(itemChangeSpy).toHaveBeenCalledWith(component.duplicateItem);
    });
  });

  describe('Price/labor per unit column', () => {
    it('should show price/labor per unit column if duplicate item is not assembly', () => {
      component.duplicateItem.isAssembly = false;
      fixture.detectChanges();

      const priceLabor = fixture.debugElement
        .query(By.directive(PricingLaborComponent))
        .injector.get(PricingLaborComponent);
      expect(priceLabor.showPriceLaborUnitColumn).toBeTruthy();
    });
  });

  describe('Drawing', () => {
    it('should have a translated label', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('estimateTakeoff.duplicateItem.drawing', undefined, 'en')
        .and.returnValue('translated-drawing');

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;

      component.duplicateItem = {} as any;
      component.isOpen = true;
      fixture.detectChanges();

      const quantityLabel = fixture.debugElement.query(By.css('#duplicateItemDrawingLabel'))
        .nativeElement as HTMLLabelElement;

      expect(quantityLabel.innerText).toContain('translated-drawing');
    });

    it('should set selectedDrawingID from duplicateItem', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243' } as any;
      component.isOpen = true;
      fixture.detectChanges();
      const drawingSelection = fixture.debugElement
        .query(By.directive(DrawingSelectionComponent))
        .injector.get(DrawingSelectionComponent);

      expect(drawingSelection.selectedDrawingId).toEqual('1243');
    });

    it('should be disabled for a non graphical estimates', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243' } as any;
      component.isOpen = true;
      fixture.detectChanges();
      const drawingSelection = fixture.debugElement
        .query(By.directive(DrawingSelectionComponent))
        .injector.get(DrawingSelectionComponent);

      expect(drawingSelection.isDisabled).toBeTruthy();
    });

    it('should be enabled for graphical estimates', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243' } as any;
      component.isOpen = true;
      component.isDrawingSelectionEnabled = true;
      fixture.detectChanges();
      const drawingSelection = fixture.debugElement
        .query(By.directive(DrawingSelectionComponent))
        .injector.get(DrawingSelectionComponent);

      expect(drawingSelection.isDisabled).toBeFalsy();
    });

    it('should set drawingId and drawingName of duplicate item and its children when selection changes', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243', children: [{}, {}] } as any;
      component.isOpen = true;
      component.isDrawingSelectionEnabled = true;
      fixture.detectChanges();

      const drawingSelection = fixture.debugElement
        .query(By.directive(DrawingSelectionComponent))
        .injector.get(DrawingSelectionComponent);
      drawingSelection.drawingSelectionChanged.emit({ id: 'drawingId', name: 'drawingName' });

      expect(component.duplicateItem).toEqual(
        jasmine.objectContaining({
          drawingName: 'drawingName',
          drawingId: 'drawingId',
          children: [
            { drawingName: 'drawingName', drawingId: 'drawingId' },
            { drawingName: 'drawingName', drawingId: 'drawingId' },
          ],
        })
      );
    });
  });

  describe('itemChange$', () => {
    it('should NOT fetch content or calculate price and labour while duplicating an item', () => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      component = fixture.componentInstance;
      component.duplicateItem = {
        estimateId: 'estimateId',
        id: 'id',
        quantity: 1,
        drawingId: '1243',
      } as any;
      estimateLineItemService.getAssemblyContents = jasmine.createSpy('getAssemblyContents').and.returnValue(of([]));
      component.itemChange$.next(component.duplicateItem);
      fixture.detectChanges();

      expect(estimateLineItemService.getAssemblyContents).not.toHaveBeenCalled();
    });
  });

  describe('workbreakdowns details and wbsMetadata', () => {
    it('should set selected items', () => {
      const workBreakdown2 = <any>{
        id: '12',
        nodeName: 'node12_test',
        treeId: 'tr12',
        treeName: 'WorkBreakdown2',
        forestId: 'forest_test',
      };
      const workBreakdown3 = <any>{
        id: '13',
        nodeName: 'node13_test',
        treeId: 'tr13',
        treeName: 'WorkBreakdown3',
        forestId: 'forest_test',
      };
      const wbsMockData = <any>[
        {
          id: '12',
          nodeName: 'node12_test',
          treeId: 'tr12',
          treeName: 'WorkBreakdown2',
        },
        {
          id: '11',
          nodeName: 'office area test',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown1',
        },
        {
          id: '13',
          nodeName: 'node13_test',
          treeId: 'tr13',
          treeName: 'WorkBreakdown3',
        },
        {
          id: '14',
          nodeName: 'level 2',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown4',
        },
      ];

      const expectedSelectedItems = <any>[
        {
          id: '12',
          nodeName: 'node12_test',
          treeId: 'tr12',
          treeName: 'WorkBreakdown2',
        },
        {
          id: '13',
          nodeName: 'node13_test',
          treeId: 'tr13',
          treeName: 'WorkBreakdown3',
        },
      ];

      const stateService = TestBed.inject(StateService);
      stateService.customerWbsNodes$ = of(wbsMockData);
      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);

      component = fixture.componentInstance;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: false,
        estimateId: 'estimateId',
        id: 'id',
        workBreakdown2: workBreakdown2.nodeName,
        workBreakdown3: workBreakdown3.nodeName,
        wbsMetadata: {
          workBreakdown2: {
            nodeId: workBreakdown2.id,
            forestId: workBreakdown2.forestId,
            treeId: workBreakdown2.treeId,
          },
          workBreakdown3: {
            nodeId: workBreakdown3.id,
            forestId: workBreakdown3.forestId,
            treeId: workBreakdown3.treeId,
          },
        },
      };

      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      expect(component.selectedItems).toEqual(expectedSelectedItems);
    });

    it('should not set selectedItem when wbsMetadata is empty', () => {
      const wbsMockData = <any>[
        {
          id: 'id1',
          nodeName: 'level 2',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown4',
        },
        {
          id: 'id2',
          nodeName: 'Level 1',
          treeId: 'wbs_1',
          treeName: 'workbreakdown3',
        },
      ];

      const stateService = TestBed.inject(StateService);
      stateService.customerWbsNodes$ = of(wbsMockData);

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243', wbsMetadata: {} } as any;
      component.isOpen = true;
      fixture.detectChanges();

      const wbsSelectionComponent = fixture.debugElement
        .query(By.directive(WbsExtendedSelectionComponent))
        .injector.get(WbsExtendedSelectionComponent);

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      estimateItemService.duplicateEstimateLineItem = jasmine
        .createSpy('duplicateEstimateLineItem')
        .and.returnValue(of({}));

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(wbsSelectionComponent.selectedItems).toEqual([]);
    });

    it('should not reset selectedItem when isSelectedWbsNodeSet is true', () => {
      const workBreakdown2 = <any>{
        id: '12',
        nodeName: 'node12_test',
        treeId: 'tr12',
        treeName: 'WorkBreakdown2',
        forestId: 'forest_test',
      };
      const workBreakdown3 = <any>{
        id: '13',
        nodeName: 'node13_test',
        treeId: 'tr13',
        treeName: 'WorkBreakdown3',
        forestId: 'forest_test',
      };
      const wbsMockData = <any>[
        {
          id: '12',
          nodeName: 'node12_test',
          treeId: 'tr12',
          treeName: 'WorkBreakdown2',
        },
        {
          id: '11',
          nodeName: 'office area test',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown1',
        },
        {
          id: '13',
          nodeName: 'node13_test',
          treeId: 'tr13',
          treeName: 'WorkBreakdown3',
        },
        {
          id: '14',
          nodeName: 'level 2',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown4',
        },
      ];

      const stateService = TestBed.inject(StateService);
      stateService.customerWbsNodes$ = of(wbsMockData);
      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);

      component = fixture.componentInstance;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: true,
        estimateId: 'estimateId',
        id: 'id',
        workBreakdown2: workBreakdown2.nodeName,
        workBreakdown3: workBreakdown3.nodeName,
        wbsMetadata: {
          workBreakdown2: {
            nodeId: workBreakdown2.id,
            forestId: workBreakdown2.forestId,
            treeId: workBreakdown2.treeId,
          },
          workBreakdown3: {
            nodeId: workBreakdown3.id,
            forestId: workBreakdown3.forestId,
            treeId: workBreakdown3.treeId,
          },
        },
      };

      fixture.componentInstance.isOpen = true;
      fixture.componentInstance.isSelectedWbsNodeSet = true;
      fixture.detectChanges();

      expect(component.selectedItems).toEqual(undefined);
    });

    it('should set the workbreakdowns when duplicateButton is pressed', () => {
      const customerNodes = <any>[
        {
          id: '12',
          nodeName: 'node12_test',
          treeId: 'tr12',
          treeName: 'WorkBreakdown2',
        },
        {
          id: '11',
          nodeName: 'office area test',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown1',
        },
        {
          id: '13',
          nodeName: 'node13_test',
          treeId: 'tr13',
          treeName: 'WorkBreakdown3',
        },
        {
          id: '14',
          nodeName: 'level 2',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown4',
        },
      ];

      const workBreakdown2 = <WbsNodeExtended>{
        id: '12',
        nodeName: 'node12_test',
        treeId: 'tr12',
        treeName: 'WorkBreakdown2',
        forestId: 'forest_test',
        isSelected: true,
      };
      const workBreakdown3 = <WbsNodeExtended>{
        id: '13',
        nodeName: 'node13_test',
        treeId: 'tr13',
        treeName: 'WorkBreakdown3',
        forestId: 'forest_test',
        isSelected: true,
      };

      const stateService = TestBed.inject(StateService);
      stateService.customerWbsNodes$ = of(customerNodes);

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.isOpen = true;

      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: true,
        estimateId: 'estimateId',
        id: 'id',
        workBreakdown3: workBreakdown3.nodeName,
        wbsMetadata: {
          workBreakdown3: {
            nodeId: workBreakdown3.id,
            forestId: workBreakdown3.forestId,
            treeId: workBreakdown3.treeId,
          },
        },
      };
      fixture.detectChanges();

      //initially the original line item has only one tag set
      const formGroup: FormGroup = component.duplicateAuditTrailForm.controls['workBreakdowns'] as FormGroup;
      formGroup.setControl('WorkBreakdown3', new FormControl(workBreakdown3));

      const quantityNumberBox = fixture.debugElement
        .query(By.directive(DxNumberBoxComponent))
        .injector.get(DxNumberBoxComponent);
      quantityNumberBox.onValueChanged.emit({ value: 123 });

      Guid.create = jasmine.createSpy('create').and.returnValue('new id');

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      estimateItemService.duplicateEstimateLineItem = jasmine
        .createSpy('duplicateEstimateLineItem')
        .and.returnValue(of({}));

      //user adds a new tag for workBreakdown2
      formGroup.addControl('WorkBreakdown2', new FormControl(workBreakdown2));

      const expectedWbsNodes = [workBreakdown3, workBreakdown2];
      const takeoffWbsService = TestBed.inject(TakeoffWbsBuilderService);
      spyOn(takeoffWbsService, 'setWbsPropertiesForLineItem');

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      expect(takeoffWbsService.setWbsPropertiesForLineItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          annotationGroupId: null,
          id: 'new id',
          origin: Origin.Manual,
          workBreakdown2: null,
          workBreakdown3: null,
          wbsMetadata: {},
          workBreakdown4: null,
          workBreakdown1: null,
        }),
        jasmine.objectContaining(expectedWbsNodes)
      );

      expect(estimateItemService.duplicateEstimateLineItem).toHaveBeenCalled();
    });

    it('should call setWbsPropertiesForLineItem with selected wbs before duplicating', () => {
      const workBreakdown2 = <any>{
        id: '12',
        nodeName: 'node12_test',
        treeId: 'tr12',
        treeName: 'WorkBreakdown2',
        forestId: 'forest_test',
      };
      const workBreakdown3 = <any>{
        id: '13',
        nodeName: 'node13_test',
        treeId: 'tr13',
        treeName: 'WorkBreakdown3',
        forestId: 'forest_test',
      };
      const wbsMockData = <any>[
        {
          id: '12',
          nodeName: 'node12_test',
          treeId: 'tr12',
          treeName: 'WorkBreakdown2',
        },
        {
          id: '11',
          nodeName: 'office area test',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown1',
        },
        {
          id: '13',
          nodeName: 'node13_test',
          treeId: 'tr13',
          treeName: 'WorkBreakdown3',
        },
        {
          id: '14',
          nodeName: 'level 2',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown4',
        },
      ];

      const stateService = TestBed.inject(StateService);
      stateService.customerWbsNodes$ = of(wbsMockData);
      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);

      component = fixture.componentInstance;
      component.duplicateItem = <any>{
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size',
        isAssembly: true,
        estimateId: 'estimateId',
        id: 'id',
        origin: Origin.Model3D,
        workBreakdown2: workBreakdown2.nodeName,
        workBreakdown3: workBreakdown3.nodeName,
        wbsMetadata: {
          workBreakdown2: {
            nodeId: workBreakdown2.id,
            forestId: workBreakdown2.forestId,
            treeId: workBreakdown2.treeId,
          },
          workBreakdown3: {
            nodeId: workBreakdown3.id,
            forestId: workBreakdown3.forestId,
            treeId: workBreakdown3.treeId,
          },
        },
      };
      fixture.detectChanges();

      //initially the original line item has only one tag set
      const formGroup: FormGroup = component.duplicateAuditTrailForm.controls['workBreakdowns'] as FormGroup;
      formGroup.setControl('WorkBreakdown3', new FormControl(workBreakdown3));

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      estimateItemService.duplicateEstimateLineItem = jasmine
        .createSpy('duplicateEstimateLineItem')
        .and.returnValue(of({}));
      Guid.create = jasmine.createSpy('create').and.returnValue('new id');
      const takeoffWbsService = TestBed.inject(TakeoffWbsBuilderService);
      spyOn(takeoffWbsService, 'setWbsPropertiesForLineItem');

      formGroup.addControl('WorkBreakdown2', new FormControl(workBreakdown2));

      component.onDuplicateButtonClicked();
      fixture.detectChanges();

      const expectedWbsNodes = [workBreakdown3, workBreakdown2];

      expect(takeoffWbsService.setWbsPropertiesForLineItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          annotationGroupId: null,
          id: 'new id',
          origin: Origin.Manual,
          workBreakdown2: null,
          workBreakdown3: null,
          wbsMetadata: {},
          workBreakdown4: null,
          workBreakdown1: null,
        }),
        jasmine.objectContaining(expectedWbsNodes)
      );
    });
  });
});
