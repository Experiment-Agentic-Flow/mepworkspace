import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TakeoffDuplicateItemComponent } from './takeoff-duplicate-item.component';
import {
  PricingLaborComponent,
  SliderPanelComponent,
  SliderPanelTestDoubleComponent,
} from '@hcworkspace/hcui/shared/ui';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DxNumberBoxComponent } from 'devextreme-angular';
import { TakeoffItemBasicDetailComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { DrawingSelectComponent } from 'libs/shared/drawings/feature/src/lib/components/drawing-select/drawing-select.component';
import { WorkBreakdownSelectionComponent } from 'libs/hcui/shared/ui/src/lib/components/work-breakdown-selection/work-breakdown-selection.component';
import { ManageWorkBreakdownsComponent } from '@hcworkspace/hcui/wbs/feature';

describe('TakeoffDuplicateItemComponent', () => {
  let component: TakeoffDuplicateItemComponent;
  let fixture: ComponentFixture<TakeoffDuplicateItemComponent>;

  beforeEach(
    waitForAsync(() => {
      const stateServiceStub = MockService(StateService, {
        currencySymbol$: of(undefined),
        featureWBS$: of(undefined),
        isManageWbsSliderOpened$: of(undefined),
        customerWbsNodes$: of([]),
        toggleManageWbsSlider: null,
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
        declarations: [
          TakeoffDuplicateItemComponent,
          SliderPanelTestDoubleComponent,
          MockComponent(TakeoffItemBasicDetailComponent),
          MockComponent(PricingLaborComponent),
          MockComponent(DxNumberBoxComponent),
          MockComponent(DrawingSelectComponent),
          MockComponent(WorkBreakdownSelectionComponent),
          MockComponent(ManageWorkBreakdownsComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: StateService, useFactory: () => stateServiceStub },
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
  });

  describe('Price & Labor Recalculation', () => {
    it('should enable the price and labor recalculation if item is not assembly', () => {
      component.duplicateItem.isAssembly = false;
      fixture.detectChanges();

      const priceLabor = fixture.debugElement
        .query(By.directive(PricingLaborComponent))
        .injector.get(PricingLaborComponent);
      expect(priceLabor.isTotalsCalculationsEnabled).toBeTruthy();
    });

    it('should not enable the price and labor recalculation if item is assembly', () => {
      component.duplicateItem.isAssembly = true;
      fixture.detectChanges();

      const priceLabor = fixture.debugElement
        .query(By.directive(PricingLaborComponent))
        .injector.get(PricingLaborComponent);
      expect(priceLabor.isTotalsCalculationsEnabled).toBeFalsy();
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

    it('should not show price/labor per unit column if duplicate item is assembly', () => {
      component.duplicateItem.isAssembly = true;
      fixture.detectChanges();

      const priceLabor = fixture.debugElement
        .query(By.directive(PricingLaborComponent))
        .injector.get(PricingLaborComponent);
      expect(priceLabor.showPriceLaborUnitColumn).toBeFalsy();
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
        .query(By.directive(DrawingSelectComponent))
        .injector.get(DrawingSelectComponent);

      expect(drawingSelection.selectedDrawingId).toEqual('1243');
    });

    it('should be disabled for a non graphical estimates', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243' } as any;
      component.isOpen = true;
      fixture.detectChanges();
      const drawingSelection = fixture.debugElement
        .query(By.directive(DrawingSelectComponent))
        .injector.get(DrawingSelectComponent);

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
        .query(By.directive(DrawingSelectComponent))
        .injector.get(DrawingSelectComponent);

      expect(drawingSelection.isDisabled).toBeFalsy();
    });

    it('should set drawingId of duplicate item when selection changes', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243' } as any;
      component.isOpen = true;
      component.isDrawingSelectionEnabled = true;
      fixture.detectChanges();

      const drawingSelection = fixture.debugElement
        .query(By.directive(DrawingSelectComponent))
        .injector.get(DrawingSelectComponent);
      drawingSelection.selectedDrawingIdChange.emit('23456');

      expect(component.duplicateItem.drawingId).toEqual('23456');
    });
  });

  describe('WBS', () => {
    it('should show the wbs selection when feature flag is enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureWBS$ = of(true);

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243' } as any;
      component.isOpen = true;
      fixture.detectChanges();

      const wbsSelection = fixture.debugElement
        .query(By.directive(WorkBreakdownSelectionComponent))
        .injector.get(WorkBreakdownSelectionComponent);

      expect(wbsSelection).not.toBeNull();
    });

    it('should NOT show wbs selection when feature flag not enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureWBS$ = of(false);

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243' } as any;
      component.isOpen = true;
      fixture.detectChanges();

      const wbsSelection = fixture.debugElement.query(By.directive(WorkBreakdownSelectionComponent));

      expect(wbsSelection).toBeNull();
    });

    it('should be hidden the wbs manage pop up by default', () => {
      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243' } as any;
      component.isOpen = true;
      fixture.detectChanges();

      const manageWbs = fixture.debugElement
        .query(By.directive(ManageWorkBreakdownsComponent))
        .injector.get(ManageWorkBreakdownsComponent);

      expect(manageWbs.isSliderOpened).toBeFalsy();
    });

    it('should show the wbs manage pop up when the manage wbs slider state is open and feature is enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureWBS$ = of(true);
      stateService.isManageWbsSliderOpened$ = of(true);

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243' } as any;
      component.isOpen = true;
      fixture.detectChanges();

      const manageWbs = fixture.debugElement
        .query(By.directive(ManageWorkBreakdownsComponent))
        .injector.get(ManageWorkBreakdownsComponent);

      expect(manageWbs).not.toBeNull();
      expect(manageWbs.isSliderOpened).toBeTruthy();
    });

    it('should NOT show the wbs manage pop up when the manage wbs slider state is closed', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureWBS$ = of(true);
      stateService.isManageWbsSliderOpened$ = of(false);

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243' } as any;
      component.isOpen = true;
      fixture.detectChanges();

      const manageWbs = fixture.debugElement
        .query(By.directive(ManageWorkBreakdownsComponent))
        .injector.get(ManageWorkBreakdownsComponent);

      expect(manageWbs.isSliderOpened).toBeFalsy();
    });

    it('should set selectedItem of wbs selection component', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureWBS$ = of(true);
      const wbsMockData = <any>[
        {
          nodeName: 'System 3',
          treeId: 'wbs_1',
          treeName: 'Work Breakdown Structure',
        },
        {
          nodeName: 'office area test',
          treeId: 'wbs_1',
          treeName: 'Work Breakdown Structure',
        },
        {
          nodeName: 'Office Area',
          treeId: 'wbs_1',
          treeName: 'Work Breakdown Structure',
        },
        {
          nodeName: 'level 2',
          treeId: 'wbs_1',
          treeName: 'Work Breakdown Structure',
        },
        {
          nodeName: 'Level 1',
          treeId: 'wbs_1',
          treeName: 'Work Breakdown Structure',
        },
      ];
      stateService.customerWbsNodes$ = of(wbsMockData);

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243', workBreakdown1: 'System 3' } as any;
      component.isOpen = true;
      fixture.detectChanges();

      const wbsSelection = fixture.debugElement
        .query(By.directive(WorkBreakdownSelectionComponent))
        .injector.get(WorkBreakdownSelectionComponent);

      expect(wbsSelection.selectedItem).toEqual({
        nodeName: 'System 3',
        treeId: 'wbs_1',
        treeName: 'Work Breakdown Structure',
      } as any);
    });

    it('should NOT set selectedItem of wbs selection component again if already set once', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureWBS$ = of(true);
      const wbsMockData = <any>[
        {
          nodeName: 'System 3',
          treeId: 'wbs_1',
          treeName: 'Work Breakdown Structure',
        },
        {
          nodeName: 'office area test',
          treeId: 'wbs_1',
          treeName: 'Work Breakdown Structure',
        },
      ];
      stateService.customerWbsNodes$ = of(wbsMockData);

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243', workBreakdown1: 'System 3' } as any;
      component.isOpen = true;
      component.isSelectedWbsNodeSet = true;
      fixture.detectChanges();

      const wbsSelection = fixture.debugElement
        .query(By.directive(WorkBreakdownSelectionComponent))
        .injector.get(WorkBreakdownSelectionComponent);

      expect(wbsSelection.selectedItem).toBeNull();
    });

    it('should set selectedItem of wbs selection component to null if no matches found', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureWBS$ = of(true);
      const wbsMockData = <any>[
        {
          nodeName: 'System 3',
          treeId: 'wbs_1',
          treeName: 'Work Breakdown Structure',
        },
        {
          nodeName: 'office area test',
          treeId: 'wbs_1',
          treeName: 'Work Breakdown Structure',
        },
      ];
      stateService.customerWbsNodes$ = of(wbsMockData);

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243', workBreakdown1: 'System 33' } as any;
      component.isOpen = true;
      fixture.detectChanges();

      const wbsSelection = fixture.debugElement
        .query(By.directive(WorkBreakdownSelectionComponent))
        .injector.get(WorkBreakdownSelectionComponent);

      expect(wbsSelection.selectedItem).toBeNull();
    });

    it('should set manage wbs slider visibilty on manage button click ', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureWBS$ = of(true);

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      component = fixture.componentInstance;
      component.duplicateItem = { quantity: 1, drawingId: '1243' } as any;
      component.isOpen = true;
      fixture.detectChanges();

      const wbsSelection = fixture.debugElement
        .query(By.directive(WorkBreakdownSelectionComponent))
        .injector.get(WorkBreakdownSelectionComponent);
      const spyOntoggleManageWbsSlider = spyOn(stateService, 'toggleManageWbsSlider');
      wbsSelection.onManageWbsOptionClicked.emit();
      fixture.detectChanges();

      expect(spyOntoggleManageWbsSlider).toHaveBeenCalledWith(true);
    });
  });
});
