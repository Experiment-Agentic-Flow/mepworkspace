import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffDuplicateMultipleItemsComponent } from './takeoff-duplicate-multiple-items.component';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { signal, SimpleChange } from '@angular/core';
import { SharedUserInterfaceMepSpinnerModule, SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import {
  DrawingSelectionComponent,
  SharedDrawingsFeatureModule,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';

describe('TakeoffDuplicateMultipleItemsComponent', () => {
  let component: TakeoffDuplicateMultipleItemsComponent;
  let fixture: ComponentFixture<TakeoffDuplicateMultipleItemsComponent>;
  let estimateTakeoffFacade: EstimateTakeoffFacade;
  let estimateApi: EstimatesApi;
  let selectedItemsSignalService: SelectedItemsSignalService;

  beforeEach(() => {
    estimateTakeoffFacade = MockService(EstimateTakeoffFacade, {
      get isDuplicatedSuccessfully() {
        return signal(null);
      },
    });
    spyOnAllFunctions(estimateTakeoffFacade);

    estimateApi = MockService(EstimatesApi, {
      get selectedEstimateId() {
        return signal(null);
      },
    });
    spyOnAllFunctions(estimateApi);

    selectedItemsSignalService = MockService(SelectedItemsSignalService, {
      get getSelectedItems() {
        return signal([]);
      },
    });
    spyOnAllFunctions(selectedItemsSignalService);

    TestBed.configureTestingModule({
      declarations: [
        TakeoffDuplicateMultipleItemsComponent,
        MockDirective(SpinnerDirective),
        MockComponent(WbsSelectComponent),
        MockComponent(DrawingSelectionComponent),
      ],
      imports: [
        TranslocoModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(SharedUserInterfaceMepSpinnerModule),
        MockModule(SharedDrawingsFeatureModule),
      ],
      providers: [
        { provide: TRANSLOCO_SCOPE, useValue: 'estimateTakeoffFeature' },
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacade },
        { provide: EstimatesApi, useValue: estimateApi },
        { provide: SelectedItemsSignalService, useValue: selectedItemsSignalService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(TakeoffDuplicateMultipleItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('onClosePopUp', () => {
    it('should close popup', () => {
      createComponent();
      const spy = jest.spyOn(component.isPopUpOpen, 'emit');

      component.closePopUp();

      expect(spy).toHaveBeenCalledWith(false);
    });
  });

  describe('ngOnChanges', () => {
    it('should set selectedEstimateLineItems when visible is true', () => {
      createComponent();
      const spy = jest.spyOn(selectedItemsSignalService, 'getSelectedItems');

      component.ngOnChanges({ visible: new SimpleChange(null, true, true) });

      expect(spy).toHaveBeenCalled();
    });

    it('should not set selectedEstimateLineItems when visible is false', () => {
      createComponent();
      const spy = jest.spyOn(selectedItemsSignalService, 'getSelectedItems');

      component.ngOnChanges({ visible: new SimpleChange(null, false, true) });

      expect(spy).toHaveBeenCalledTimes(0);
    });

    describe('setSelectedWbsTags', () => {
      it('should set a setSelectedWbsTags value when visible is true', () => {
        createComponent();
        jest
          .spyOn(selectedItemsSignalService, 'getSelectedItems')
          .mockReturnValue([{ workBreakdown2: 'wbs' } as EstimateLineItem]);
        const expectedMap = new Map<string, string>([['workBreakdown2', 'wbs']]);

        component.ngOnChanges({ visible: new SimpleChange(null, true, true) });

        expect(Array.from(component.selectedWbsTagByTreeName.entries())).toEqual(Array.from(expectedMap.entries()));
      });

      it('should not set a setSelectedWbsTags value when visible is false', () => {
        createComponent();
        jest
          .spyOn(selectedItemsSignalService, 'getSelectedItems')
          .mockReturnValue([{ workBreakdown2: 'wbs' } as EstimateLineItem]);

        component.ngOnChanges({ visible: new SimpleChange(null, false, true) });

        expect(component.selectedWbsTagByTreeName).toBeUndefined();
      });

      it('should set one selected tag value for a wbs tree name if all the line items have that value selected', () => {
        createComponent();
        const lineItems = [
          { workBreakdown2: 'wbs' } as EstimateLineItem,
          { workBreakdown2: 'wbs' } as EstimateLineItem,
        ];
        const expectedMap = new Map<string, string>([['workBreakdown2', 'wbs']]);
        jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(lineItems);
        component.ngOnChanges({ visible: new SimpleChange(null, true, true) });

        expect(Array.from(component.selectedWbsTagByTreeName.entries())).toEqual(Array.from(expectedMap.entries()));
      });

      it('should set multiple values text for a wbs tree name if the line items have different values selected', () => {
        const lineItems = [
          { workBreakdown2: 'wbs 1' } as EstimateLineItem,
          { workBreakdown2: 'wbs 2' } as EstimateLineItem,
        ];
        const multipleValues = 'multiple values';
        const expectedMap = new Map<string, string>([['workBreakdown2', multipleValues]]);
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(lineItems);
        jest
          .spyOn(translocoService, 'translate')
          .mockImplementation(() => 'estimateTakeoffFeature.multipleDuplicateItems.multipleValues')
          .mockReturnValue(multipleValues);
        createComponent();

        component.ngOnChanges({ visible: new SimpleChange(null, true, true) });

        expect(Array.from(component.selectedWbsTagByTreeName.entries())).toEqual(Array.from(expectedMap.entries()));
      });

      it('should set multiple values text for a wbs tree name and one value for another wbs name depending if the line items have selected different wsb tags or the same tag', () => {
        const lineItems = [
          { workBreakdown2: 'wbs 1', workBreakdown3: 'wbs' } as EstimateLineItem,
          { workBreakdown2: 'wbs 2', workBreakdown3: 'wbs' } as EstimateLineItem,
        ];
        const multipleValues = 'multiple values';
        const expectedMap = new Map<string, string>([
          ['workBreakdown2', multipleValues],
          ['workBreakdown3', 'wbs'],
        ]);
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(lineItems);
        jest
          .spyOn(translocoService, 'translate')
          .mockImplementation(() => 'estimateTakeoffFeature.multipleDuplicateItems.multipleValues')
          .mockReturnValue(multipleValues);
        createComponent();

        component.ngOnChanges({ visible: new SimpleChange(null, true, true) });

        expect(Array.from(component.selectedWbsTagByTreeName.entries())).toEqual(Array.from(expectedMap.entries()));
      });
    });

    describe('setSelectedDrawingId', () => {
      it('should set a selectedDrawingId value when visible is true', () => {
        createComponent();
        jest
          .spyOn(selectedItemsSignalService, 'getSelectedItems')
          .mockReturnValue([{ drawingId: 'drawing_123' } as EstimateLineItem]);
        component.ngOnChanges({ visible: new SimpleChange(null, true, true) });

        expect(component.selectedDrawingId).toBe('drawing_123');
      });

      it('should not set a selectedDrawingId value when visible is false', () => {
        createComponent();
        jest
          .spyOn(selectedItemsSignalService, 'getSelectedItems')
          .mockReturnValue([{ drawingId: 'drawing_123' } as EstimateLineItem]);
        component.ngOnChanges({ visible: new SimpleChange(null, false, true) });

        expect(component.selectedDrawingId).toBeUndefined();
      });

      it('should set selectedDrawingId to common drawing value when all the line items have the same drawing', () => {
        createComponent();
        const lineItems = [
          { drawingId: 'drawing_123' } as EstimateLineItem,
          { drawingId: 'drawing_123' } as EstimateLineItem,
        ];
        jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(lineItems);
        component.ngOnChanges({ visible: new SimpleChange(null, true, true) });

        expect(component.selectedDrawingId).toBe('drawing_123');
      });

      it('should set selectedDrawingId to multiple values when the line items have different drawings', () => {
        const lineItems = [
          { drawingId: 'drawing_123' } as EstimateLineItem,
          { drawingId: 'drawing_456' } as EstimateLineItem,
        ];
        const multipleValues = 'multiple values';
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(lineItems);
        jest
          .spyOn(translocoService, 'translate')
          .mockImplementation(() => 'estimateTakeoffFeature.multipleDuplicateItems.multipleValues')
          .mockReturnValue(multipleValues);
        createComponent();

        component.ngOnChanges({ visible: new SimpleChange(null, true, true) });

        expect(component.selectedDrawingId).toBe(multipleValues);
      });
    });
  });

  describe('onSubmit', () => {
    it('should call duplicateEstimateLineItems', () => {
      // Arrange
      createComponent();
      jest.spyOn(estimateApi, 'selectedEstimateId').mockImplementation(signal('estimate_123'));
      jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue([
        { id: '1', quantity: 10 },
        { id: '2', quantity: 20 },
      ] as EstimateLineItem[]);
      component.ngOnChanges({ visible: new SimpleChange(null, true, true) });

      // Act
      component.onSubmit();

      // Assert
      expect(estimateTakeoffFacade.duplicateEstimateLineItems).toHaveBeenLastCalledWith('estimate_123', [
        { id: '1', quantity: 10 },
        { id: '2', quantity: 20 },
      ]);
    });

    it('should set isBusy to true', () => {
      createComponent();

      component.isBusy = false;
      fixture.detectChanges();
      component.onSubmit();

      expect(component.isBusy).toBe(true);
    });
  });

  describe('constructor', () => {
    it('should call close popup when is duplicate successfully', () => {
      const isDuplicatedSuccessfully = signal(false);
      jest.spyOn(estimateTakeoffFacade, 'isDuplicatedSuccessfully').mockImplementation(isDuplicatedSuccessfully);

      createComponent();

      const spy = jest.spyOn(component.isPopUpOpen, 'emit');

      isDuplicatedSuccessfully.set(true);

      fixture.detectChanges();

      expect(spy).toHaveBeenCalledWith(false);
    });

    it('should emit duplicationSuccess when is duplicate successfully', () => {
      const isDuplicatedSuccessfully = signal(false);
      jest.spyOn(estimateTakeoffFacade, 'isDuplicatedSuccessfully').mockImplementation(isDuplicatedSuccessfully);

      createComponent();

      const spy = jest.spyOn(component.duplicationSuccess, 'emit');
      isDuplicatedSuccessfully.set(true);

      fixture.detectChanges();

      expect(spy).toHaveBeenCalled();
    });

    it('should set isBusy to false when is duplicate successfully', () => {
      const isDuplicatedSuccessfully = signal(false);
      jest.spyOn(estimateTakeoffFacade, 'isDuplicatedSuccessfully').mockImplementation(isDuplicatedSuccessfully);

      createComponent();

      isDuplicatedSuccessfully.set(true);
      component.isBusy = true;
      fixture.detectChanges();

      expect(component.isBusy).toBe(false);
    });
  });
});
