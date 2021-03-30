import { Store } from 'node_modules/@ngrx/store';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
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
import { Estimate, draft, estimateStatus } from '@hcworkspace/hcui/estimates/data-access';
import { Router } from '@angular/router';
import { By } from '@angular/platform-browser';
import { using } from 'jasmine-test-cases';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service'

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
  transform(list: any[], filter: any) { }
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

    const logsFacade: LogsFacade = <any>{
      get allLogs$() { return; },
      loadUserLogs() { },
      saveLog(op, msg) { }
    }

    const storeStub = {
      select() { },
      pipe() { },
      dispatch() { }
    }
    const estimateFacadeStub: EstimatesFacade = <any>{
      get selectedEstimate$() { return of([]); },
      get loaded$() { return of(); },
      get allEstimates$() { return of([]); },
      get currentStatus$() { return of() },

      get isFinalPricingLoaded$() { return of() },

      setEstimateCreatePopupVisibleStatus: () => { },
      setEstimateEditPopupVisibleStatus: () => { },
      setEstimateDuplicatePopupVisibleStatus: () => { },
      setEstimateDuplicateSpinnerVisibleStatus: () => { },
      loadAll() { },
      createEstimate() { },
      editEstimate() { },
      selectEstimate() { },
      deleteEstimate() { },
      saveEstimates() { },
      transferWonEstimate() { },
      reloadEstimate() { },
      editEstimateStatus() { },
      duplicateEstimate() { },
      loadEstimateFinalPricing() { }
    };

    const stateServiceStub: StateService = <any>{
      get featureScheduleItems$() { return of({ TruEst_Dev_BaseWBS : true}) },
      get featureFlagData$() { return of(true) },
      get isEUContent$() { return of(false) },
      resetUnassignedScheduleItems: () => { },
      resetLastUserWbsNode: () => { }
    }

    const translocoServiceStub: TranslocoService = <any>{
      translateObject() { return <any>{} },
      translate() { },
      getActiveLang() { return "" },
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
      declarations: [ViewComponent, ContainsPipeStub, NewEstimateStubComponent, MockComponent(DupestimateComponent), BusyStubDirective, EditEstimateStatusComponentStub],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store, useFactory: () => storeStub },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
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

      const estimateFacadeStub = TestBed.inject(EstimatesFacade);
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
    const containsSpy = spyOn(ContainsPipeStub.prototype, 'transform').and.returnValue(null);
    const subject = fixture.componentInstance;

    // Act
    subject.onFilterChanged('filter');
    fixture.detectChanges();

    // Assert
    expect(containsSpy).toHaveBeenCalledWith(undefined, { name: 'filter' })
  });

  it('should set popup visible to false when onEstimateCreated() is called', () => {
    const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
    service.estimateCreatePopupVisibleStatus$ = of(false);
    const setItemSpy = spyOn(service, 'setEstimateCreatePopupVisibleStatus');

    component.onEstimateCreated();
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isCreateEstimatePopupVisible$).toBeUndefined();
    expect(component.isPopupCreated).toBeFalsy();
  });

  it('should set popup visible to true when createEstimate() is called', () => {
    const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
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

  it('should call resetLastUserWbsNode() when onEstimateDuplicate() is called if featureWbs is true', () => {
    const featureFlagData = {
      TruEst_Dev_BaseWBS: true
    }
    const stateService: StateService = TestBed.inject(StateService);
    const resetLastUserWbsNodeSpy = spyOn(stateService, 'resetLastUserWbsNode');
    spyOnProperty(stateService, 'featureFlagData$').and.returnValue(of(featureFlagData));

    const estimate = <any>{ duplicate: true, originalId: '12', user: 'user' };
    const testFixture = TestBed.createComponent(ViewComponent);
    const subject = testFixture.componentInstance;
    testFixture.detectChanges();

    subject.onEstimateDuplicate(estimate);
    expect(resetLastUserWbsNodeSpy).toHaveBeenCalledTimes(1);
  });

  it('should call resetLastUserWbsNode() when onEstimateDuplicate() is called if featureWbs is false', () => {
    const featureFlagData = {
      TruEst_Dev_BaseWBS: false
    }
    const stateService: StateService = TestBed.inject(StateService);
    const resetLastUserWbsNodeSpy = spyOn(stateService, 'resetLastUserWbsNode');
    spyOnProperty(stateService, 'featureFlagData$').and.returnValue(of(featureFlagData));

    const estimate = <any>{ duplicate: true, originalId: '12', user: 'user' };

    component.onEstimateDuplicate(estimate);

    expect(resetLastUserWbsNodeSpy).toHaveBeenCalledTimes(0);
  });

  it('should call resetLastUserWbsNode() when selectEstimate() is called if featureWbs is true', () => {
    const featureFlagData = {
      TruEst_Dev_BaseWBS: true
    }
    const stateService: StateService = TestBed.inject(StateService);
    const resetLastUserWbsNodeSpy = spyOn(stateService, 'resetLastUserWbsNode');
    spyOnProperty(stateService, 'featureFlagData$').and.returnValue(of(featureFlagData));
    const testFixture = TestBed.createComponent(ViewComponent);
    const subject = testFixture.componentInstance;
    testFixture.detectChanges();

    subject.selectEstimate('1');
    expect(resetLastUserWbsNodeSpy).toHaveBeenCalledTimes(1);
  });

  it('should not call resetLastUserWbsNode() when selectEstimate() is called if featureWbs is false', () => {
    const featureFlagData = {
      TruEst_Dev_BaseWBS: false
    }
    const stateService: StateService = TestBed.inject(StateService);
    const resetLastUserWbsNodeSpy = spyOn(stateService, 'resetLastUserWbsNode');
    spyOnProperty(stateService, 'featureFlagData$').and.returnValue(of(featureFlagData));

    component.selectEstimate('1');
    expect(resetLastUserWbsNodeSpy).toHaveBeenCalledTimes(0);
  });

  it('should call resetLastUserWbsNode() when createEstimate() is called if featureWbs is true', () => {
    const featureFlagData = {
      TruEst_Dev_BaseWBS: true
    }
    const stateService: StateService = TestBed.inject(StateService);
    const resetLastUserWbsNodeSpy = spyOn(stateService, 'resetLastUserWbsNode');
    spyOnProperty(stateService, 'featureFlagData$').and.returnValue(of(featureFlagData));
    const testFixture = TestBed.createComponent(ViewComponent);
    const subject = testFixture.componentInstance;
    testFixture.detectChanges();

    subject.createEstimate();
    expect(resetLastUserWbsNodeSpy).toHaveBeenCalledTimes(1);
  });

  it('should not call resetLastUserWbsNode() when createEstimate() is called if featureWbs is false', () => {
    const featureFlagData = {
      TruEst_Dev_BaseWBS: false
    }
    const stateService: StateService = TestBed.inject(StateService);
    const resetLastUserWbsNodeSpy = spyOn(stateService, 'resetLastUserWbsNode');
    spyOnProperty(stateService, 'featureFlagData$').and.returnValue(of(featureFlagData));

    component.createEstimate();
    expect(resetLastUserWbsNodeSpy).toHaveBeenCalledTimes(0);
  });

  it('should set popup visible and popupVisibleEdit to false when onEstimateSaveCanceled() is called', () => {
    const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
    service.estimateCreatePopupVisibleStatus$ = of(false);
    const setItemSpy = spyOn(service, 'setEstimateCreatePopupVisibleStatus');

    component.onEstimateSaveCanceled();
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isCreateEstimatePopupVisible$).toBeUndefined();
    expect(component.isPopupCreated).toBeFalsy();
  });

  it('should set popup visible to false when onEstimateDuplicate() is called', () => {
    const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
    service.estimateDuplicatePopupVisibleStatus$ = of(false);
    const setItemSpy = spyOn(service, 'setEstimateDuplicatePopupVisibleStatus');
    const setSpinnerSpy = spyOn(service, 'setEstimateDuplicateSpinnerVisibleStatus');
    const duplicateSpy = spyOn(service, 'duplicateEstimate');
    const estimate = <any>{ duplicate: true, originalId: '12', user: 'user' };

    component.onEstimateDuplicate(estimate);

    expect(setItemSpy).toHaveBeenCalledWith(false);
    expect(setSpinnerSpy).toHaveBeenCalledWith(true);
    expect(duplicateSpy).toHaveBeenCalledWith(estimate);
    expect(component.isDuplicateEstimatePopupVisible$).toBeUndefined();
  });

  it('should set popup visible to false and not call estimateFacade when onEstimateDuplicate() is called without a duplicated estimate', () => {
    const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
    service.estimateDuplicatePopupVisibleStatus$ = of(false);
    const setItemSpy = spyOn(service, 'setEstimateDuplicatePopupVisibleStatus');
    const setSpinnerSpy = spyOn(service, 'setEstimateDuplicateSpinnerVisibleStatus');
    const duplicateSpy = spyOn(service, 'duplicateEstimate');
    const estimate = <any>{ duplicate: false, originalId: '12' };

    component.onEstimateDuplicate(estimate);

    expect(setItemSpy).toHaveBeenCalledWith(false);
    expect(setSpinnerSpy).not.toHaveBeenCalled();
    expect(duplicateSpy).not.toHaveBeenCalled();
    expect(component.isDuplicateEstimatePopupVisible$).toBeUndefined();
  });

  it('should set popup visible to true when createEstimate() is called', () => {
    const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
    service.estimateDuplicatePopupVisibleStatus$ = of(true);
    const setItemSpy = spyOn(service, 'setEstimateDuplicatePopupVisibleStatus');
    component.copyEstimate('1234', 'en');
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isDuplicateEstimatePopupVisible$).toBeDefined();

    let isVisible = false;
    component.isDuplicateEstimatePopupVisible$.subscribe(data => (isVisible = data));
    expect(isVisible).toBeTruthy();
  });

  it('should set popup visible and popupVisibleEdit to false when onEstimateDuplicateCanceled() is called', () => {
    const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
    service.estimateDuplicatePopupVisibleStatus$ = of(false);
    const setItemSpy = spyOn(service, 'setEstimateDuplicatePopupVisibleStatus');

    component.onEstimateDuplicateCanceled();
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isDuplicateEstimatePopupVisible$).toBeUndefined();
    expect(component.isPopupCreated).toBeFalsy();
  });

  it('should set popup visible to false when onEstimateEdited() is called', () => {
    const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
    service.estimateEditPopupVisibleStatus$ = of(false);
    const setItemSpy = spyOn(service, 'setEstimateEditPopupVisibleStatus');

    component.onEstimateEdited();
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isEditEstimatePopupVisible$).toBeUndefined();
    expect(component.isPopupCreated).toBeFalsy();
  });

  it('should set popup visible to true when editEstimate() is called', () => {
    const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(service, 'loaded$').and.returnValue(of(true));
    const estimateId = '1234';
    spyOnProperty(service, 'allEstimates$').and.returnValue(of([<any>{ id: estimateId, name: 'blabla' }, <any>{ id: '112', name: 'noname' }]));
    service.estimateEditPopupVisibleStatus$ = of(true);
    const setItemSpy = spyOn(service, 'setEstimateEditPopupVisibleStatus');

    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.editEstimate(estimateId);

    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isEditEstimatePopupVisible$).toBeDefined();

    let isVisible = false;
    component.isEditEstimatePopupVisible$.subscribe(data => (isVisible = data));
    expect(isVisible).toBeTruthy();
    expect(component.isPopupCreated).toBeTruthy();
  });

  it('should set popup visible and popupVisibleEdit to false when onEstimateEdited() is called of', () => {
    const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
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
      industry: DiscriminatorIndustry.Mechanical,
      status: draft,
      isFinalPricingLoaded: false,
      contentLanguage: 'en'
    };
    const index = 1;

    const estimateFacadeStub = TestBed.inject(EstimatesFacade);
    spyOn(estimateFacadeStub, 'selectEstimate').and.callThrough();

    component.selectEstimate("1");

    expect(estimateFacadeStub.selectedEstimate$).toBeTruthy();
    component.selectedEstimate = estimate;
    component.selectedIndex = index;
    fixture.detectChanges();
  });

  it('should open a dialog on deleteEstimate', () => {
    const estimateModel = <any>{ id: "estimate.id", name: "estimate.name" };

    const confirmSpy = spyOn(dialog, "custom").and.callThrough();
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const translateSpy = spyOn(translocoService, "translate");

    component.deleteEstimate(estimateModel);

    expect(confirmSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenCalled();
  });

  it('should edit estimate with correct status when the transfer pop-up is not shown on onStatusChanged event', () => {
    const estimateId = 'e123g6';
    const estimate: Estimate = <any>{ status: 'Draft', id: estimateId };
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacade, 'loaded$').and.returnValue(of(true));
    spyOnProperty(estimateFacade, 'allEstimates$').and.returnValue(of([estimate]));
    const spyOnEditEstimate = spyOn(estimateFacade, 'editEstimateStatus');

    const stateService: StateService = TestBed.inject(StateService);
    const featureScheduledItem = false
    spyOnProperty(stateService, 'featureScheduleItems$').and.returnValue(of(featureScheduledItem));

    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    const status: estimateStatus = 'Lost';

    component.onStatusChanged(status, estimateId);

    expect(estimate.status).toEqual(status);
    expect(spyOnEditEstimate).toHaveBeenCalledWith(estimate, featureScheduledItem);
  });

  it('should not set status or call estimateFacade.editEstimateStatus when the status is the same as current one', () => {
    const estimateId = 'e123g5';
    const status: estimateStatus = 'Draft';
    const estimate: Estimate = <any>{ status: status, id: estimateId };
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacade, 'loaded$').and.returnValue(of(true));
    spyOnProperty(estimateFacade, 'allEstimates$').and.returnValue(of([estimate]));
    const spyOnEditEstimate = spyOn(estimateFacade, 'editEstimateStatus');

    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.onStatusChanged(status, estimateId);

    expect(estimate.status).toEqual(status);
    expect(spyOnEditEstimate).not.toHaveBeenCalled();
  });

  it('should not set status or call estimateFacade.editEstimateStatus when the transfer pop-up is shown', () => {
    const estimateId = 'e123g5';
    const status: estimateStatus = 'Draft';
    const estimate: Estimate = <any>{ status: status, id: estimateId };
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacade, 'loaded$').and.returnValue(of(true));
    spyOnProperty(estimateFacade, 'allEstimates$').and.returnValue(of([estimate]));
    const spyOnEditEstimate = spyOn(estimateFacade, 'editEstimateStatus');

    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.isPopupTransferVisible = true;
    component.onStatusChanged(status, estimateId);

    expect(estimate.status).toEqual(status);
    expect(spyOnEditEstimate).not.toHaveBeenCalled();
  });

  it('should show pop-up transfer window and check the final pricing when there is EU Content and Won status', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'isEUContent$').and.returnValue(of(true));

    const estimateId = 'e123g5';
    const estimate: Estimate = <any>{ status: 'Draft', id: estimateId };
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacade, 'loaded$').and.returnValue(of(true));
    spyOnProperty(estimateFacade, 'allEstimates$').and.returnValue(of([estimate]));
    const loadEstimateFinalPricingSpy = spyOn(estimateFacade, 'loadEstimateFinalPricing');

    const status: estimateStatus = 'Won';

    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.onStatusChanged('Won', estimateId);

    expect(component.isPopupTransferVisible).toEqual(true);
    expect(loadEstimateFinalPricingSpy).toHaveBeenCalledTimes(1);
  });

  it('should not show pop-up transfer window when there is Won status but no EU Content', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const estimateId = 'e123g5';
    const estimate: Estimate = <any>{ status: 'Draft', id: estimateId };
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacade, 'loaded$').and.returnValue(of(true));
    spyOnProperty(estimateFacade, 'allEstimates$').and.returnValue(of([estimate]));
    spyOnProperty(stateService, 'isEUContent$').and.returnValue(of(false));

    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.onStatusChanged('Won', estimateId);

    expect(component.isPopupTransferVisible).toEqual(false);
    expect(spyOn(estimateFacade, 'loadEstimateFinalPricing')).not.toHaveBeenCalled();
  });

  it('should not show pop-up transfer window when there is EU Content but no Won status', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'isEUContent$').and.returnValue(of(true));

    const estimateId = 'e123g5';
    const estimate: Estimate = <any>{ status: 'Draft', id: estimateId };
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacade, 'loaded$').and.returnValue(of(true));
    spyOnProperty(estimateFacade, 'allEstimates$').and.returnValue(of([estimate]));

    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.onStatusChanged('Lost', estimateId);

    expect(component.isPopupTransferVisible).toEqual(false);
  });

  it('should call estimateFacade.transferWonEstimate and set status to Won on transferAndSetWonStatus', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'isEUContent$').and.returnValue(of(true));

    const featureScheduledItem = false
    spyOnProperty(stateService, 'featureScheduleItems$').and.returnValue(of(featureScheduledItem));

    const previousStatus = 'Draft'
    const estimateId = 'e123g5'
    const estimate: Estimate = <any>{ status: previousStatus, id: estimateId };
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);

    spyOnProperty(estimateFacade, 'loaded$').and.returnValue(of(true));
    spyOnProperty(estimateFacade, 'allEstimates$').and.returnValue(of([estimate, <any>{ id: '112' }]));
    const spyOnTransferWonEstimate = spyOn(estimateFacade, 'transferWonEstimate');

    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.onStatusChanged('Won', estimateId)
    component.transferWonEstimate();

    expect(estimate.status).toEqual('Won');
    expect(spyOnTransferWonEstimate).toHaveBeenCalledWith(estimate, previousStatus, featureScheduledItem);
  });

  it('should set isPopupTransferVisible false and isFinalPricing undefined on doNotTransfer', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'isEUContent$').and.returnValue(of(true));

    const estimateId = 'e123g5';
    const status = 'Draft'
    const estimate: Estimate = <any>{ status: status, id: estimateId, isFinalPricingLoaded: true };
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacade, 'loaded$').and.returnValue(of(true));
    spyOnProperty(estimateFacade, 'allEstimates$').and.returnValue(of([estimate]));

    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.onStatusChanged('Won', estimateId);
    component.doNotTransfer();

    expect(component.isPopupTransferVisible).toEqual(false);
    expect(estimate.status).toEqual(status);
    expect(estimate.isFinalPricingLoaded).toEqual(undefined);
  });

  it('should set isCardClicked to true on openStatusDropDown', () => {
    const estimate = <any>{ status: 'Draft', id: '1234', isCardClicked: false };

    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.openStatusDropDown(estimate);

    expect(estimate.isCardClicked).toEqual(true);
  });

  it('should set isEstimateTransferred to true when status is Won and is EU Content on ngOnInit', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'isEUContent$').and.returnValue(of(true));

    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacade, 'loaded$').and.returnValue(of(true));
    spyOnProperty(estimateFacade, 'allEstimates$').and.returnValue(of([<any>{ status: 'Won', isEstimateTransferred: false }, <any>{ status: 'Lost', isEstimateTransferred: false }]));

    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    expect(component.allEstimatesCards.length).toEqual(2);
    expect(component.allEstimatesCards[0].isEstimateTransferred).toEqual(true);
    expect(component.allEstimatesCards[0].status).toEqual('Won');
    expect(component.allEstimatesCards[1].isEstimateTransferred).toEqual(false);
  });

  it('should return current localisedStatus on getGurrentStatus', () => {
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    const status = of(() => 'Won');
    spyOnProperty(estimateFacade, 'currentStatus$').and.returnValue(status);

    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.statusList = [
      { statusKey: 'Draft', localisedStatus: 'Draft' },
      { statusKey: 'Won', localisedStatus: 'WonTest' }
    ];
    const emits = [];
    component.getCurrentStatus('').subscribe(result => emits.push(result));

    expect(emits[0]).toEqual('WonTest');
  });

  it('should set isPopupCreated to false on onHidden', () => {
    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.onHidden();

    expect(component.isPopupCreated).toEqual(false);
  });

  it('should get all estimates and have a created date to sort by', () => {
    const estimateFacadeStub: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(of(true));
    spyOnProperty(estimateFacadeStub, 'allEstimates$')
      .and.returnValue(of([
        { createdDate: new Date(2001, 1, 2) },
        { createdDate: new Date(2001, 1, 1) },
        { createdDate: new Date(2001, 1, 3) },
        { createdDate: new Date(2001, 1, 6) }]));

    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    expect(component.allEstimatesCards).toEqual(<any>[
      { createdDate: new Date(2001, 1, 6) },
      { createdDate: new Date(2001, 1, 3) },
      { createdDate: new Date(2001, 1, 2) },
      { createdDate: new Date(2001, 1, 1) }])
  });

  it('onFinalPricingClick() should call estimateFacade.selectEstimate and navigate to /closeout', () => {
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    const selectEstimateSpy = spyOn(estimateFacade, 'selectEstimate');
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigateByUrl');

    fixture = TestBed.createComponent(ViewComponent);
    component = fixture.componentInstance;
    component.editedEstimateId = '15555';

    fixture.detectChanges();

    component.onFinalPricingClick(component.editedEstimateId);

    expect(selectEstimateSpy).toHaveBeenCalledWith(component.editedEstimateId);
    expect(routerSpy).toHaveBeenCalledWith("/closeout");
  });

  it('Closeout Link and message should be disabled when Final Pricing is false', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    const isLoaded = of(() => false);
    spyOnProperty(estimatesFacade, "isFinalPricingLoaded$").and.returnValue(isLoaded);

    let closeOutLink = fixture.debugElement.query(By.css("#final-pricing-notification"));
    expect(closeOutLink).toBeNull();

    component.isPopupTransferVisible = true;
    fixture.detectChanges();

    closeOutLink = fixture.debugElement.query(By.css("#final-pricing-notification"));
    expect(closeOutLink).toBeTruthy();
  });

  it('Closeout Link and message should be disabled when Final Pricing is undefined', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    const isLoaded = of(() => undefined);
    spyOnProperty(estimatesFacade, "isFinalPricingLoaded$").and.returnValue(isLoaded);

    let closeOutLink = fixture.debugElement.query(By.css("#final-pricing-notification"));
    expect(closeOutLink).toBeNull();

    component.isPopupTransferVisible = true;
    fixture.detectChanges();

    closeOutLink = fixture.debugElement.query(By.css("#final-pricing-notification"));
    expect(closeOutLink).toBeTruthy();
  });

  it('should delete estimate from estimate card list when an estimate is deleted', () => {
    const testFixture = TestBed.createComponent(ViewComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.allEstimatesCopy = [
      <any>{ status: 'Draft', id: 'id1' },
      <any>{ status: 'Lost', id: 'id2' }];

    component.setupEstimateCardList();

    expect(component.allEstimatesCards.length).toEqual(component.allEstimatesCopy.length);
    expect(component.allEstimatesCards).toEqual([
      <any>{ status: 'Draft', id: 'id1' },
      <any>{ status: 'Lost', id: 'id2' }]
    );

    component.allEstimatesCopy.splice(1, 1);
    component.setupEstimateCardList();

    expect(component.allEstimatesCards.length).toEqual(component.allEstimatesCopy.length);
    expect(component.allEstimatesCards).toEqual([
      <any>{ status: 'Draft', id: 'id1' }]
    );
  });

  using
    .cases(
      [
        [
          <any>{ createdDate: "2020-07-10T08:16:22.164Z", isValid: true },
          <any>{ createdDate: "2020-07-20T08:16:22.164Z", isValid: true }
        ],
        [
          <any>{ createdDate: "2020-07-20T08:16:22.164Z" },
          <any>{ createdDate: "2020-07-10T08:16:22.164Z" }
        ]
      ],
      [
        [
          <any>{ createdDate: undefined, isValid: false },
          <any>{ createdDate: "2020-07-30T08:16:22.164Z", isValid: true }
        ],
        [
          <any>{ createdDate: "2020-07-30T08:16:22.164Z" },
          <any>{ createdDate: undefined }
        ]
      ],
      [
        [
          <any>{ createdDate: "", isValid: false },
          <any>{ createdDate: "2020-07-30T08:16:22.164Z", isValid: true }
        ],
        [
          <any>{ createdDate: "2020-07-30T08:16:22.164Z", isValid: true },
          <any>{ createdDate: "" }
        ]
      ],
      [
        [
          <any>{ createdDate: "2020-07-4008:16:22.164Z", isValid: false }, // invalid date
          <any>{ createdDate: "2020-07-30T08:16:22.164Z", isValid: true }
        ],
        [
          <any>{ createdDate: "2020-07-30T08:16:22.164Z" },
          <any>{ createdDate: "2020-07-4008:16:22.164Z" }
        ]
      ],
      [
        [
          <any>{ createdDate: "2020-07-30T08:16:22.164Z", isValid: true },
          <any>{ createdDate: null, isValid: false },
        ],
        [
          <any>{ createdDate: "2020-07-30T08:16:22.164Z" },
          <any>{ createdDate: null }
        ]
      ],
      [
        [
          <any>{ createdDate: null, isValid: false },
          <any>{ createdDate: "2020-07-30T08:16:22.164Z", isValid: true },
        ],
        [
          <any>{ createdDate: "2020-07-30T08:16:22.164Z" },
          <any>{ createdDate: null }
        ]
      ]
    )
    .it('should test if sortDates sorts the data descending correctly', (unsortedList, expectedResult) => {
      spyOn(component.dateFns, "parseJSON").and.returnValues(unsortedList[0].createdDate, unsortedList[1].createdDate);
      spyOn(component.dateFns, "isValid").and.returnValues(unsortedList[0].isValid, unsortedList[1].isValid);
      spyOn(component.dateFns, "compareDesc").and.returnValue(-1);

      const result = component.sortByDate(unsortedList);

      expect(result.length).toEqual(expectedResult.length);
      for (let index = 0; index < result.length; index++) {
        expect(result[index].createdDate).toEqual(expectedResult[index].createdDate)
      }
    });
});
