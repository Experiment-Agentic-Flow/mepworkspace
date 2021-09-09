import { Store } from 'node_modules/@ngrx/store';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { EstimateListComponent } from './estimate-list.component';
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

@Component({ selector: 'mep-manage-estimate', template: '' })
class ManageEstimateStubComponent {
  @Input() isPopUpVisible;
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
  let component: EstimateListComponent;
  let fixture: ComponentFixture<EstimateListComponent>;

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
      get isEstimatePopUpVisible$() {return of(false)},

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
      editEstimateStatus() { },
      duplicateEstimate() { },
      loadEstimateFinalPricing() { },
      openEstimatePopUp() { }
    };

    const stateServiceStub: StateService = <any>{
      get featureScheduleItems$() { return of(true) },
      get featureWBS$() { return of(false) },
      get featureNewEstimates$() {return of(false)},
      get featureProjects$() {return of(false)},
      selectedProjectId$: of(""),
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
      declarations: [EstimateListComponent, ContainsPipeStub, NewEstimateStubComponent, MockComponent(DupestimateComponent), BusyStubDirective, EditEstimateStatusComponentStub, ManageEstimateStubComponent],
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
    fixture = TestBed.createComponent(EstimateListComponent);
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

      const testFixture = TestBed.createComponent(EstimateListComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(subject.estimatesLoaded$).toBeTruthy();
      expect(subject.estimateLaborChangeSaving$).toBeFalsy();
      expect(estimateFacadeStub.allEstimates$).toBeTruthy();
      expect(subject.isPopupCreated).toBeFalsy();
    });
  });

  describe('Projects', () => {
    it('should set isProjectsFeatureEnabled if featureProjects$ is true', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([<any>{ id: 'test', name: 'test' }]));
      spyOnProperty(stateService, 'featureProjects$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(EstimateListComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isProjectsFeatureEnabled).toBeTruthy();
    });

    it('should get the projectId from stateService', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([<any>{ id: 'test', name: 'test' }]));
      stateService.selectedProjectId$ = of("test");

      const fixture = TestBed.createComponent(EstimateListComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.projectId).toBe("test");
    });

    it('should filter out estimates which do not have the projectId', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([<any>{ id: 'test', name: 'test' }]));
      spyOnProperty(stateService, 'featureProjects$').and.returnValue(of(true));
      stateService.selectedProjectId$ = of("test1");
      const testFixture = TestBed.createComponent(EstimateListComponent);
      const component = testFixture.componentInstance;
      testFixture.detectChanges();

      component.allEstimatesCopy = [
        <any>{ status: 'Draft', id: 'id1', projectId: 'test1' },
        <any>{ status: 'Lost', id: 'id2', projectId: 'test2' }];

      component.setupEstimateCardList();

      expect(component.allEstimatesCards.length).toEqual(1);
      expect(component.allEstimatesCards).toEqual([
        <any>{ status: 'Draft', id: 'id1', projectId: 'test1' }
      ]);
    });

    it('should filter out all estimates if none have the projectId', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([<any>{ id: 'test', name: 'test' }]));
      spyOnProperty(stateService, 'featureProjects$').and.returnValue(of(true));
      stateService.selectedProjectId$ = of("test3");
      const testFixture = TestBed.createComponent(EstimateListComponent);
      const component = testFixture.componentInstance;
      testFixture.detectChanges();

      component.allEstimatesCopy = [
        <any>{ status: 'Draft', id: 'id1', projectId: 'test1' },
        <any>{ status: 'Lost', id: 'id2', projectId: 'test2' }];

      component.setupEstimateCardList();

      expect(component.allEstimatesCards.length).toEqual(0);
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
    const stateService: StateService = TestBed.inject(StateService);
    const resetLastUserWbsNodeSpy = spyOn(stateService, 'resetLastUserWbsNode');
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(true));

    const estimate = <any>{ duplicate: true, originalId: '12', user: 'user' };
    const testFixture = TestBed.createComponent(EstimateListComponent);
    const subject = testFixture.componentInstance;
    testFixture.detectChanges();

    subject.onEstimateDuplicate(estimate);
    expect(resetLastUserWbsNodeSpy).toHaveBeenCalledTimes(1);
  });

  it('should not call resetLastUserWbsNode() when onEstimateDuplicate() is called if featureWbs is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const resetLastUserWbsNodeSpy = spyOn(stateService, 'resetLastUserWbsNode');
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(false));

    const estimate = <any>{ duplicate: true, originalId: '12', user: 'user' };

    component.onEstimateDuplicate(estimate);

    expect(resetLastUserWbsNodeSpy).toHaveBeenCalledTimes(0);
  });

  it('should call resetLastUserWbsNode() when selectEstimate() is called if featureWbs is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const resetLastUserWbsNodeSpy = spyOn(stateService, 'resetLastUserWbsNode');
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(true));
    const testFixture = TestBed.createComponent(EstimateListComponent);
    const subject = testFixture.componentInstance;
    testFixture.detectChanges();

    subject.selectEstimate('1');
    expect(resetLastUserWbsNodeSpy).toHaveBeenCalledTimes(1);
  });

  it('should not call resetLastUserWbsNode() when selectEstimate() is called if featureWbs is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const resetLastUserWbsNodeSpy = spyOn(stateService, 'resetLastUserWbsNode');
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(false));

    component.selectEstimate('1');
    expect(resetLastUserWbsNodeSpy).toHaveBeenCalledTimes(0);
  });

  it('should call resetLastUserWbsNode() when createEstimate() is called if featureWbs is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const resetLastUserWbsNodeSpy = spyOn(stateService, 'resetLastUserWbsNode');
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(true));
    const testFixture = TestBed.createComponent(EstimateListComponent);
    const subject = testFixture.componentInstance;
    testFixture.detectChanges();

    subject.createEstimate();
    expect(resetLastUserWbsNodeSpy).toHaveBeenCalledTimes(1);
  });

  it('should not call resetLastUserWbsNode() when createEstimate() is called if featureWbs is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const resetLastUserWbsNodeSpy = spyOn(stateService, 'resetLastUserWbsNode');
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(false));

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
    expect(duplicateSpy).toHaveBeenCalledWith(estimate, false);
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

    const testFixture = TestBed.createComponent(EstimateListComponent);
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

    const testFixture = TestBed.createComponent(EstimateListComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    const status: estimateStatus = 'Lost';

    component.onStatusChanged(status, estimateId);

    expect(estimate.status).toEqual(status);
    expect(spyOnEditEstimate).toHaveBeenCalledWith(estimate, featureScheduledItem, false);
  });

  it('should not set status or call estimateFacade.editEstimateStatus when the status is the same as current one', () => {
    const estimateId = 'e123g5';
    const status: estimateStatus = 'Draft';
    const estimate: Estimate = <any>{ status: status, id: estimateId };
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacade, 'loaded$').and.returnValue(of(true));
    spyOnProperty(estimateFacade, 'allEstimates$').and.returnValue(of([estimate]));
    const spyOnEditEstimate = spyOn(estimateFacade, 'editEstimateStatus');

    const testFixture = TestBed.createComponent(EstimateListComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.onStatusChanged(status, estimateId);

    expect(estimate.status).toEqual(status);
    expect(spyOnEditEstimate).not.toHaveBeenCalled();
  });

  it('should set isCardClicked to true on openStatusDropDown', () => {
    const estimate = <any>{ status: 'Draft', id: '1234', isCardClicked: false };

    const testFixture = TestBed.createComponent(EstimateListComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.openStatusDropDown(estimate);

    expect(estimate.isCardClicked).toEqual(true);
  });

  it('should return current localisedStatus on getGurrentStatus', () => {
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    const status = of(() => 'Won');
    spyOnProperty(estimateFacade, 'currentStatus$').and.returnValue(status);

    const testFixture = TestBed.createComponent(EstimateListComponent);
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
    const testFixture = TestBed.createComponent(EstimateListComponent);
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

    const testFixture = TestBed.createComponent(EstimateListComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    expect(component.allEstimatesCards).toEqual(<any>[
      { createdDate: new Date(2001, 1, 6) },
      { createdDate: new Date(2001, 1, 3) },
      { createdDate: new Date(2001, 1, 2) },
      { createdDate: new Date(2001, 1, 1) }])
  });

  it('should delete estimate from estimate card list when an estimate is deleted', () => {
    const testFixture = TestBed.createComponent(EstimateListComponent);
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

  it('createEstimate should set isCreateEstimatePopUpVisible to true when featureNewEstimates is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureNewEstimates$').and.returnValue(of(true));
    const testFixture = TestBed.createComponent(EstimateListComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();

    component.createEstimate();

    expect(component.isCreateEstimatePopUpVisible).toBeTruthy();
  });

  it('onClosePopup should set isCreateEstimatePopUpVisible to false', () => {
    const testFixture = TestBed.createComponent(EstimateListComponent);
    const component = testFixture.componentInstance;

    component.onClosePopup();

    expect(component.isCreateEstimatePopUpVisible).toBeFalsy();
  });
});
