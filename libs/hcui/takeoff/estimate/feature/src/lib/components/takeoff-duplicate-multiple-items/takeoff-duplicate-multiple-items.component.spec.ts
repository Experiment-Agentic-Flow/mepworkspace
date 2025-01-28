import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffDuplicateMultipleItemsComponent } from './takeoff-duplicate-multiple-items.component';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoTestingModule } from '@ngneat/transloco';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { ChangeDetectorRef, signal, SimpleChange } from '@angular/core';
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
  let changeDetectorRef: ChangeDetectorRef;

  beforeEach(async () => {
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

    changeDetectorRef = MockService(ChangeDetectorRef, {
      markForCheck() {},
    });

    await TestBed.configureTestingModule({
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
        { provide: ChangeDetectorRef, useValue: changeDetectorRef }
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

    it('should set selectedDrawingId when visible is true', () => {
      createComponent();
      jest
        .spyOn(selectedItemsSignalService, 'getSelectedItems')
        .mockReturnValue([{ drawingId: 'drawing_123' } as EstimateLineItem]);
      component.ngOnChanges({ visible: new SimpleChange(null, true, true) });

      expect(component.selectedDrawingId).toBe('drawing_123');
    });

    it('should not set selectedDrawingId when visible is false', () => {
      createComponent();
      jest
        .spyOn(selectedItemsSignalService, 'getSelectedItems')
        .mockReturnValue([{ drawingId: 'drawing_123' } as EstimateLineItem]);
      component.ngOnChanges({ visible: new SimpleChange(null, false, true) });

      expect(component.selectedDrawingId).toBeUndefined();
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

    it('should set isBusy to false when is duplicate failure', () => {
      const isDuplicatedFailure = signal(false);
      jest.spyOn(estimateTakeoffFacade, 'isDuplicatedFailure').mockImplementation(isDuplicatedFailure);

      createComponent();

      isDuplicatedFailure.set(true);
      component.isBusy = true;
      fixture.detectChanges();

      expect(component.isBusy).toBe(false);
    });

    // it('should trigger change detection when is duplicate failure', () => {
    //   const isDuplicatedFailure = signal(false);
    //   jest.spyOn(estimateTakeoffFacade, 'isDuplicatedFailure').mockImplementation(isDuplicatedFailure);
    //   const spy = jest.spyOn(changeDetectorRef, 'markForCheck');

    //   createComponent();

    //   isDuplicatedFailure.set(true);
    //   fixture.detectChanges();

    //   expect(spy).toHaveBeenCalledTimes(1);
    // });
  });
});
