import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffDuplicateMultipleItemsComponent } from './takeoff-duplicate-multiple-items.component';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoTestingModule } from '@ngneat/transloco';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MockDirective, MockModule, MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { signal } from '@angular/core';
import { SharedUserInterfaceMepSpinnerModule, SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { By } from '@angular/platform-browser';

describe('TakeoffDuplicateMultipleItemsComponent', () => {
  let component: TakeoffDuplicateMultipleItemsComponent;
  let fixture: ComponentFixture<TakeoffDuplicateMultipleItemsComponent>;
  let estimateTakeoffFacade: EstimateTakeoffFacade;
  let estimateApi: EstimatesApi;
  let selectedItemsSignalService: SelectedItemsSignalService;

  beforeEach(async () => {
    estimateTakeoffFacade = MockService(EstimateTakeoffFacade, {
      get isDuplicateSuccessfully() {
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

    await TestBed.configureTestingModule({
      declarations:[MockDirective(SpinnerDirective)],
      imports: [
        TranslocoModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }), 
        TakeoffDuplicateMultipleItemsComponent,
        MockModule(SharedUserInterfaceMepSpinnerModule)       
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

  describe('onSubmit', () => {
    it('should call duplicateEstimateLineItems', () => {
      createComponent();

      jest.spyOn(estimateApi, 'selectedEstimateId').mockImplementation(signal('estimate_123'));
      jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue([
        { id: '1', quantity: 10 },
        { id: '2', quantity: 20 },
      ] as EstimateLineItem[]);

      component.onSubmit();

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

    it('should show spinner when isBusy is true', () => {
      createComponent();
      component.isBusy = true;
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(true);
      expect(spinner.mepSpinnerSize).toEqual('large');
      expect(spinner.mepSpinnerPosition).toEqual('centre');
    });

  });

  describe('constructor', () => {
    it('should call close popup when is duplicate successfully', () => {
      const isDuplicateSuccessfully = signal(false);
      jest.spyOn(estimateTakeoffFacade, 'isDuplicateSuccessfully').mockImplementation(isDuplicateSuccessfully);

      createComponent();

      const spy = jest.spyOn(component.isPopUpOpen, 'emit');

      isDuplicateSuccessfully.set(true);

      fixture.detectChanges();

      expect(spy).toHaveBeenCalledWith(false);
    });

    it('should emit duplicationSuccess when is duplicate successfully', () => {
      const isDuplicateSuccessfully = signal(false);
      jest.spyOn(estimateTakeoffFacade, 'isDuplicateSuccessfully').mockImplementation(isDuplicateSuccessfully);

      createComponent();

      const spy = jest.spyOn(component.duplicationSuccess, 'emit');
      isDuplicateSuccessfully.set(true);

      fixture.detectChanges();

      expect(spy).toHaveBeenCalled();
    });

    it('should set isBusy to false when is duplicate successfully', () => {
      const isDuplicateSuccessfully = signal(false);
      jest.spyOn(estimateTakeoffFacade, 'isDuplicateSuccessfully').mockImplementation(isDuplicateSuccessfully);

      createComponent();

      isDuplicateSuccessfully.set(true);
      component.isBusy = true;
      fixture.detectChanges();

      expect(component.isBusy).toBe(false);
    });

  });
});
