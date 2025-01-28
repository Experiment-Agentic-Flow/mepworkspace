import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffDuplicateMultipleItemsComponent } from './takeoff-duplicate-multiple-items.component';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { signal } from '@angular/core';
import { SharedUserInterfaceMepSpinnerModule, SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import {
  DrawingSelectionComponent,
  SharedDrawingsFeatureModule,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { signal, SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import {
  DrawingSelectionComponent,
  SharedDrawingsFeatureModule,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SharedUserInterfaceMepSpinnerModule, SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { TakeoffDuplicateMultipleItemsComponent } from './takeoff-duplicate-multiple-items.component';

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
      get isDuplicatedFailure() {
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
        { provide: SelectedItemsSignalService, useValue: selectedItemsSignalService }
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

  describe('selectedDrawingId', () => {
    it('should not set a selectedDrawingId value when visible is false', () => {
      jest
        .spyOn(selectedItemsSignalService, 'getSelectedItems')
        .mockReturnValue([{ drawingId: 'drawing_123' } as EstimateLineItem]);

      createComponent();
      fixture.componentRef.setInput('visible', false);
      fixture.detectChanges();

      expect(component.selectedDrawingId()).toBeUndefined();
    });

    it('should set selectedDrawingId to common drawing value when all the line items have the same drawing', () => {
      const lineItems = [
        { drawingId: 'drawing_123' } as EstimateLineItem,
        { drawingId: 'drawing_123' } as EstimateLineItem,
      ];
      jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(lineItems);

      createComponent();
      fixture.componentRef.setInput('visible', true);
      fixture.detectChanges();

      expect(component.selectedDrawingId()).toBe('drawing_123');
    });

    it('should set selectedDrawingId to multiple values when the line items have different drawings', () => {
      const lineItems = [
        { drawingId: 'drawing_123' } as EstimateLineItem,
        { drawingId: 'drawing_456' } as EstimateLineItem,
      ];
      const multipleValues = 'Multiple Values';
      jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(lineItems);
      createComponent();
      
      fixture.componentRef.setInput('visible', true);
      fixture.detectChanges();

      expect(component.selectedDrawingId()).toBe(multipleValues);
    });
  });

  describe('selectedWbsTagByTreeName', () => {
    it('should not set a setSelectedWbsTags value when visible is false', () => {
      jest
        .spyOn(selectedItemsSignalService, 'getSelectedItems')
        .mockReturnValue([{ workBreakdown2: 'wbs' } as EstimateLineItem]);

      createComponent();
      fixture.componentRef.setInput('visible', false);
      fixture.detectChanges();

      expect(component.selectedWbsTagByTreeName()).toBeUndefined();
    });

    it('should set one selected tag value for a wbs tree name if all the line items have that value selected', () => {
      const lineItems = [{ workBreakdown2: 'wbs' } as EstimateLineItem, { workBreakdown2: 'wbs' } as EstimateLineItem];
      const expectedMap = new Map<string, string>([['workBreakdown2', 'wbs']]);
      jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(lineItems);

      createComponent();
      fixture.componentRef.setInput('visible', true);
      fixture.detectChanges();

      expect(Array.from(component.selectedWbsTagByTreeName().entries())).toEqual(Array.from(expectedMap.entries()));
    });

    it('should set multiple values text for a wbs tree name if the line items have different values selected', () => {
      const lineItems = [
        { workBreakdown2: 'wbs 1' } as EstimateLineItem,
        { workBreakdown2: 'wbs 2' } as EstimateLineItem,
      ];
      const multipleValues = 'Multiple Values';
      const expectedMap = new Map<string, string>([['workBreakdown2', multipleValues]]);
      jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(lineItems);
      createComponent();
      
      fixture.componentRef.setInput('visible', true);
      fixture.detectChanges();

      expect(Array.from(component.selectedWbsTagByTreeName().entries())).toEqual(Array.from(expectedMap.entries()));
    });

    it('should set multiple values text for a wbs tree name and one value for another wbs name depending if the line items have selected different wsb tags or the same tag', () => {
      const lineItems = [
        { workBreakdown2: 'wbs 1', workBreakdown3: 'wbs' } as EstimateLineItem,
        { workBreakdown2: 'wbs 2', workBreakdown3: 'wbs' } as EstimateLineItem,
      ];
      const multipleValues = 'Multiple Values';
      const expectedMap = new Map<string, string>([
        ['workBreakdown2', multipleValues],
        ['workBreakdown3', 'wbs'],
      ]);
      jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(lineItems);
      createComponent();
      
      fixture.componentRef.setInput('visible', true);
      fixture.detectChanges();

      expect(Array.from(component.selectedWbsTagByTreeName().entries())).toEqual(Array.from(expectedMap.entries()));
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

    it('should set isBusy to false when is duplicate failure', () => {
      const isDuplicatedFailure = signal(false);
      jest.spyOn(estimateTakeoffFacade, 'isDuplicatedFailure').mockImplementation(isDuplicatedFailure);

      createComponent();

      isDuplicatedFailure.set(true);
      component.isBusy = true;
      fixture.detectChanges();

      expect(component.isBusy).toBe(false);
    });
  });

  describe('onClosePopUp', () => {
    it('should close popup', () => {
      createComponent();
      const spy = jest.spyOn(component.isPopUpOpen, 'emit');

      component.closePopUp();

      expect(spy).toHaveBeenCalledWith(false);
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
});
