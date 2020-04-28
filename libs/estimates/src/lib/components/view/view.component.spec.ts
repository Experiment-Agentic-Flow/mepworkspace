import { Store } from 'node_modules/@ngrx/store';
import { EstimatesFacade, PersistConfigService } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ViewComponent } from './view.component';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { Component, Input, Pipe, PipeTransform, Directive } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { MockComponent } from 'ng-mocks';
import { DupestimateComponent } from '../dupestimate/dupestimate.component';
import * as dialog from 'devextreme/ui/dialog';
import { LogsFacade } from '@hcworkspace/logger';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Currency } from '@hcworkspace/utils-common';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { DuplicateEstimateViewModel, EstimateViewModel, Estimate, draft, estimateStatus } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';
import { Router } from '@angular/router';


@Component({ selector: 'mep-newestimate', template: '' })
class NewEstimateStubComponent {
  @Input() estimateViewModel;
}

@Component({ selector: 'mep-edit-estimate-status', template: '' })
class EditEstimateStatusComponentStub {
  @Input() estimateViewModel;
}

@Pipe({ name: 'contains' })
class ContainsPipeStub implements PipeTransform {
  transform(list: any[], filter: any) {}
}

@Directive({ selector: '[mepBusy]' })
class BusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
  @Input() mepBusyPosition;
}

describe('ViewComponent', () => {
  let component: ViewComponent;
  let fixture: ComponentFixture<ViewComponent>;

  beforeEach(async(() => {

    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }

    const storeStub = {
      select() {},
      pipe() {},
      dispatch() {}
    }
    const estimateFacadeStub = <any>{
      get selectedEstimates$() { return of([]); },
      get loaded$() { return of(); },
      get allEstimates$() { return of([]); },
      setEstimateCreatePopupVisibleStatus: () => {},
      setEstimateEditPopupVisibleStatus: () => {},
      setEstimateDuplicatePopupVisibleStatus: () => {},
      loadAll() { },
      createEstimate() { },
      editEstimate() { },
      selectEstimate() { },
      deleteEstimate() { },
      saveEstimates() { },
      transferWonEstimate() { },
      reloadEstimate() { },
      loadEstimateFinalPricing() {}
    };

    const scheduleItemsFacadeStub = <any>{
      resetUnassignedScheduleItems: () => {}
    }

    const stateServiceStub: StateService = <any> {
      get featureScheduleItems$() { return of(true) },
      get isUkLicense$() { return of(false) }
    }

    const translocoServiceStub: TranslocoService = <any>{
      translateObject() { return <any>{} },
      translate(){},
      getActiveLang() {return ""},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false
      },
      langChanges$: of()
    }


    TestBed.configureTestingModule({
      imports: [
        FormsModule,
        HttpClientTestingModule,
        RouterTestingModule,
        DevextremeTestDoublesModule,
        UiCommonModule,
        TranslocoTestingModule
      ],
      declarations: [ViewComponent, ContainsPipeStub, NewEstimateStubComponent, MockComponent(DupestimateComponent),  BusyStubDirective, EditEstimateStatusComponentStub],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: Store, useFactory: () => storeStub },
        { provide: PersistConfigService, useValue: {} },
        { provide: LogsFacade, useFactory: () => logsFacade},
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub},
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onInit', () => {
    it('should assign estimate observables.', () => {

      const estimateFacadeStub = TestBed.get(EstimatesFacade);
      spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(of(false));
      spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of([]));

      const testFixture = TestBed.createComponent(ViewComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(subject.estimatesLoaded$).toBeTruthy();
      expect(subject.estimateLaborChangeSaving$).toBeFalsy();
      expect(estimateFacadeStub.allEstimates$).toBeTruthy();
      expect(subject.isPopupCreated).toBeFalsy();
    });
  });

  it('should provide a filter that filters on estimate name set to the search search term', () => {

    // Arrange
    const containsSpy= spyOn(ContainsPipeStub.prototype, 'transform').and.returnValue(null);
    const subject = fixture.componentInstance;

    // Act
    subject.onFilterChanged('filter');
    fixture.detectChanges();

    // Assert
    expect(containsSpy).toHaveBeenCalledWith(undefined, { name: 'filter'})
  });


  it('should set popup visible to false when onEstimateCreated() is called', () => {
    const service: EstimatesFacade = TestBed.get(EstimatesFacade);
    service.estimateCreatePopupVisibleStatus$ = of(false);
    const setItemSpy = spyOn(service, 'setEstimateCreatePopupVisibleStatus');

    component.onEstimateCreated();
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isCreateEstimatePopupVisible$).toBeUndefined();
    expect(component.isPopupCreated).toBeFalsy();
  });

  it('should set popup visible to true when createEstimate() is called', () => {
    const service: EstimatesFacade = TestBed.get(EstimatesFacade);
    service.estimateCreatePopupVisibleStatus$ = of(true);
    const setItemSpy = spyOn(service, 'setEstimateCreatePopupVisibleStatus');

    component.createEstimate();
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isCreateEstimatePopupVisible$).toBeDefined();

    let isVisible = false;
    component.isCreateEstimatePopupVisible$.subscribe(data => (isVisible = data));
    expect(isVisible).toBeTruthy();
    expect(component.isPopupCreated).toBeTruthy();
  });

  it('should set popup visible and popupVisibleEdit to false when onEstimateSaveCanceled() is called', () => {
    const service: EstimatesFacade = TestBed.get(EstimatesFacade);
    service.estimateCreatePopupVisibleStatus$ = of(false);
    const setItemSpy = spyOn(service, 'setEstimateCreatePopupVisibleStatus');

    component.onEstimateSaveCanceled();
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isCreateEstimatePopupVisible$).toBeUndefined();
    expect(component.isPopupCreated).toBeFalsy();
  });


  it('should set popup visible to false when onEstimateDuplicate() is called', () => {
    const service: EstimatesFacade = TestBed.get(EstimatesFacade);
    service.estimateDuplicatePopupVisibleStatus$ = of(false);
    const setItemSpy = spyOn(service, 'setEstimateDuplicatePopupVisibleStatus');
    const estimate = new DuplicateEstimateViewModel('bandit');
    component.onEstimateDuplicate(estimate);
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isDuplicateEstimatePopupVisible$).toBeUndefined();
  });

  it('should set popup visible to true when createEstimate() is called', () => {
    const service: EstimatesFacade = TestBed.get(EstimatesFacade);
    service.estimateDuplicatePopupVisibleStatus$ = of(true);
    const setItemSpy = spyOn(service, 'setEstimateDuplicatePopupVisibleStatus');
    const estimate = new DuplicateEstimateViewModel('bandit');
    component.copyEstimate(estimate);
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isDuplicateEstimatePopupVisible$).toBeDefined();

    let isVisible = false;
    component.isDuplicateEstimatePopupVisible$.subscribe(data => (isVisible = data));
    expect(isVisible).toBeTruthy();
  });

  it('should set popup visible and popupVisibleEdit to false when onEstimateSaveCanceled() is called', () => {
    const service: EstimatesFacade = TestBed.get(EstimatesFacade);
    service.estimateDuplicatePopupVisibleStatus$ = of(false);
    const setItemSpy = spyOn(service, 'setEstimateDuplicatePopupVisibleStatus');

    component.onEstimateDuplicateCanceled();
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isDuplicateEstimatePopupVisible$).toBeUndefined();
    expect(component.isPopupCreated).toBeFalsy();
  });


  it('should set popup visible to false when onEstimateEdited() is called', () => {
    const service: EstimatesFacade = TestBed.get(EstimatesFacade);
    service.estimateEditPopupVisibleStatus$ = of(false);
    const setItemSpy = spyOn(service, 'setEstimateEditPopupVisibleStatus');

    component.onEstimateEdited();
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isEditEstimatePopupVisible$).toBeUndefined();
    expect(component.isPopupCreated).toBeFalsy();
  });


  it('should set popup visible to true when editEstimate() is called', () => {
    const service: EstimatesFacade = TestBed.get(EstimatesFacade);
    service.estimateEditPopupVisibleStatus$ = of(true);
    const setItemSpy = spyOn(service, 'setEstimateEditPopupVisibleStatus');
    const estimate = new EstimateViewModel('bandit');
    component.editEstimate(estimate);
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isEditEstimatePopupVisible$).toBeDefined();

    let isVisible = false;
    component.isEditEstimatePopupVisible$.subscribe(data => (isVisible = data));
    expect(isVisible).toBeTruthy();
    expect(component.isPopupCreated).toBeTruthy();
  });

  it('should set popup visible and popupVisibleEdit to false when onEstimateEdited() is called of', () => {
    const service: EstimatesFacade = TestBed.get(EstimatesFacade);
    service.estimateEditPopupVisibleStatus$ = of(false);
    const setItemSpy = spyOn(service, 'setEstimateEditPopupVisibleStatus');

    component.onEstimateEdited();
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isEditEstimatePopupVisible$).toBeUndefined();

    service.estimateCreatePopupVisibleStatus$ = of(false);
    const setItemSpCreate = spyOn(service, 'setEstimateCreatePopupVisibleStatus');

    component.onEstimateCreated();
    expect(setItemSpCreate).toHaveBeenCalled();
    expect(component.isCreateEstimatePopupVisible$).toBeUndefined();
    expect(component.isPopupCreated).toBeFalsy();
  });

  it('it should select an Estimate when called', () => {
    const estimate: Estimate = {
      id: "123",
      name: "test",
      isDeleted: false,
      projectId: null,
      estimateid: "test",
      estimatorName: "test",
      dueDate: null,
      createdDate: null,
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD,
      mcaaLaborChosen: true,
      region: 'US',
      status: draft,
      isFinalPricingLoaded: false
    };
    const index = 1;

    const estimateFacadeStub = TestBed.get(EstimatesFacade);
    spyOn(estimateFacadeStub, 'selectEstimate').and.callThrough();

    component.selectEstimate("1");

    expect(estimateFacadeStub.selectedEstimates$).toBeTruthy();
    component.selectedEstimate = estimate;
    component.selectedIndex = index;
    fixture.detectChanges();
  });

  it('should open a dialog on deleteEstimate', () => {
    const estimateModel = <any>{ id: "estimate.id", name: "estimate.name"};

    const confirmSpy = spyOn(dialog, "custom").and.callThrough();
    const translocoService: TranslocoService = TestBed.get(TranslocoService);
    const translateSpy = spyOn(translocoService, "translate");

    component.deleteEstimate(estimateModel);

    expect(confirmSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenCalled();
  });

  it('should edit estimate with correct status when the transfer pop-up is not shown on onStatusChanged event', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);

    const spyOnEditEstimate = spyOn(estimateFacade, 'editEstimate');

    const status: estimateStatus = 'Lost';
    const estimate: Estimate = <any>{ status: 'Draft' };

    component.onStatusChanged(<any>{ item: { statusKey: status }}, estimate);

    expect(component.estimateViewModel.status).toEqual(status);
    expect(spyOnEditEstimate).toHaveBeenCalledWith(component.estimateViewModel);
  });

  it('should not set status or call estimateFacade.editEstimate when the status is the same as current one', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);

    const spyOnEditEstimate = spyOn(estimateFacade, 'editEstimate');

    const status: estimateStatus = 'Draft';
    const estimate: Estimate = <any>{ status: 'Draft' };

    component.onStatusChanged(<any>{ item: { statusKey: status }}, estimate);

    expect(component.estimateViewModel.status).toEqual(status);
    expect(spyOnEditEstimate).not.toHaveBeenCalled();
  });

  it('should not set status or call estimateFacade.editEstimate when the transfer pop-up is shown', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    const spyOnEditEstimate = spyOn(estimateFacade, 'editEstimate');

    const status: estimateStatus = 'Won';
    const estimate: Estimate = <any>{ status: 'Draft' };

    component.isPopupTransferVisible = true;
    component.onStatusChanged(<any>{ item: { statusKey: status }}, estimate);

    expect(component.estimateViewModel.status).toEqual(estimate.status);
    expect(spyOnEditEstimate).not.toHaveBeenCalled();
  });

  it('should show pop-up transfer window and check the final pricing when there is a UK license and Won status', () => {
    const stateService: StateService = TestBed.get(StateService);
    spyOnProperty(stateService, 'isUkLicense$').and.returnValue(of(true));

    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    const loadEstimateFinalPricingSpy = spyOn(estimateFacade, 'loadEstimateFinalPricing');

    const status: estimateStatus = 'Won';
    const estimate: Estimate = <any>{ status: 'Draft' };

    fixture = TestBed.createComponent(ViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.onStatusChanged(<any>{ item: { statusKey: status }}, estimate);

    expect(component.isPopupTransferVisible).toEqual(true);
    expect(loadEstimateFinalPricingSpy).toHaveBeenCalledTimes(1);
  });

  it('should not show pop-up transfer window when there is Won status but no UK license', () => {
    const stateService: StateService = TestBed.get(StateService);
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    spyOnProperty(stateService, 'isUkLicense$').and.returnValue(of(false));

    const status: estimateStatus = 'Won';
    const estimate: Estimate = <any>{ status: 'Draft' };

    fixture = TestBed.createComponent(ViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.onStatusChanged(<any>{ item: { statusKey: status }}, estimate);

    expect(component.isPopupTransferVisible).toEqual(false);
    expect(spyOn(estimateFacade, 'loadEstimateFinalPricing')).not.toHaveBeenCalled();
  });

  it('should not show pop-up transfer window when there is a UK license but no Won status', () => {
    const stateService: StateService = TestBed.get(StateService);
    spyOnProperty(stateService, 'isUkLicense$').and.returnValue(of(true));

    const status: estimateStatus = 'Lost';
    const estimate: Estimate = <any>{ status: 'Draft' };

    fixture = TestBed.createComponent(ViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.onStatusChanged(<any>{ item: { statusKey: status }}, estimate);

    expect(component.isPopupTransferVisible).toEqual(false);
  });

  it('should call estimateFacade.transferWonEstimate on transferAndSetWonStatus', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    const spyOnTransferWonEstimate = spyOn(estimateFacade, 'transferWonEstimate');

    fixture = TestBed.createComponent(ViewComponent);
    component = fixture.componentInstance;
    component.estimateViewModel = <any>{
      id: '1234',
      status: 'Won'
    };
    fixture.detectChanges();
    component.transferWonEstimate();

    expect(spyOnTransferWonEstimate).toHaveBeenCalledWith(component.estimateViewModel.id);
  });

  it('should call estimateFacade.reloadEstimate on setPreviousStatus', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    const spyOnReloadEstimate = spyOn(estimateFacade, 'reloadEstimate');

    fixture = TestBed.createComponent(ViewComponent);
    component = fixture.componentInstance;
    component.estimateViewModel = <any>{
      id: '1234',
      status: 'Draft'
    };
    fixture.detectChanges();
    component.setPreviousStatus();

    expect(spyOnReloadEstimate).toHaveBeenCalledWith(component.estimateViewModel);
  });

  it('onFinalPricingClick() should call estimateFacade.selectEstimate and navigate to /closeout', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    const selectEstimateSpy = spyOn(estimateFacade, 'selectEstimate');
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigateByUrl');

    fixture = TestBed.createComponent(ViewComponent);
    component = fixture.componentInstance;
    component.estimateViewModel = <any>{
      id: '15555',
      status: 'Won'
    };
    fixture.detectChanges();

    component.onFinalPricingClick(component.estimateViewModel.id);

    expect(selectEstimateSpy).toHaveBeenCalledWith(component.estimateViewModel.id);
    expect(routerSpy).toHaveBeenCalledWith("/closeout");
  });
});
