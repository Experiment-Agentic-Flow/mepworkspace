import { ViewComponent } from './../../components/view/view.component';
import { Store, StoreModule} from 'node_modules/@ngrx/store';
import { EstimatesFacade, AuthFacade } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimatesComponent } from './estimates.component';
import { RouterTestingModule} from '@angular/router/testing';
import { Router } from "@angular/router";
import { of } from 'rxjs';
import { Component, Input } from '@angular/core';
import { By } from '@angular/platform-browser';
import { hot, getTestScheduler } from 'jasmine-marbles';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Estimate } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';


class MockRouter { public navigate() {}; }

@Component({ selector: 'mep-create', template: 'content' })
  class CreateEstimateStubComponent { }

@Component({ selector: 'mep-view', template: 'content' })
class ViewEstimatesStubComponent { @Input() allEstimatesCopy: Estimate[]; }

describe('EstimatesComponent', () => {
  let subject: EstimatesComponent;
  let fixture: ComponentFixture<EstimatesComponent>;

  beforeEach(async(() => {
    const estimateFacadeStub = <any>{
      get allEstimates$() { return of(); },
      get loaded$() { return of(); },
      fetchThumbNails(a)  {}
    };

    const authFacadeStub = <any>{
      get isAuthenticated$() { return of(); }
    };

    TestBed.configureTestingModule({
      imports: [ RouterTestingModule, DevextremeTestDoublesModule, StoreModule.forRoot({}), TranslocoTestingModule ],
      declarations: [ EstimatesComponent, CreateEstimateStubComponent, ViewEstimatesStubComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        Store,
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub},
        { provide: AuthFacade, useFactory: () => authFacadeStub},
        { provide: Router,  useClass: MockRouter }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimatesComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should display the create estimate view when there are no existing estimates', () => {
    const estimateFacadeStub = TestBed.get(EstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of([]));


    const authFacadeStub = TestBed.get(AuthFacade);
    spyOnProperty(authFacadeStub, 'isAuthenticated$').and.returnValue(hot('-a--', { a: true }));

    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges();
    getTestScheduler().flush(); // Emit values
    testfixture.detectChanges() // Update elements

    const createEstimateStub: CreateEstimateStubComponent = testfixture.debugElement
      .queryAll(By.directive(CreateEstimateStubComponent))
      .map(e => e.injector.get(CreateEstimateStubComponent))[0];

    expect(createEstimateStub).toBeDefined();
  });

  it('should NOT display the create estimate view when there are existing estimates', () => {
    const estimateFacadeStub = TestBed.get(EstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of([{ id: 'estimate-id'}]));
    spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(of(true));

    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges();

    const createEstimateStub: CreateEstimateStubComponent = testfixture.debugElement
      .queryAll(By.directive(CreateEstimateStubComponent))
      .map(e => e.injector.get(CreateEstimateStubComponent))[0];

    expect(createEstimateStub).toBeUndefined();
  });

  it('SHOULD display the create estimate view when estimates are subsequently marked as not loaded or empty', ()=> {
    const estimateFacadeStub = TestBed.get(EstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(hot('-a--b', { a: true, b: false }));
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(hot('-a--b', { a: [{}], b: [] }));

    const authFacadeStub = TestBed.get(AuthFacade);
    spyOnProperty(authFacadeStub, 'isAuthenticated$').and.returnValue(hot('-a--', { a: true }));

    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges() // Initial subscription
    getTestScheduler().flush(); // Emit values
    testfixture.detectChanges() // Update elements

    const createEstimateStub: CreateEstimateStubComponent = testfixture.debugElement
      .queryAll(By.directive(CreateEstimateStubComponent))
      .map(e => e.injector.get(CreateEstimateStubComponent))[0];

    expect(createEstimateStub).toBeTruthy();
  });

  it('should display the estimates list view when there are existing estimates', () => {
    const estimateFacadeStub = TestBed.get(EstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of([{ id: 'estimate-id'}]));
    spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(of(true));

    const authFacadeStub = TestBed.get(AuthFacade);
    spyOnProperty(authFacadeStub, 'isAuthenticated$').and.returnValue(hot('-a--', { a: true }));

    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges();
    getTestScheduler().flush(); // Emit values
    testfixture.detectChanges() // Update elements

    const viewEstimateStub: ViewEstimatesStubComponent = testfixture.debugElement
      .queryAll(By.directive(ViewEstimatesStubComponent))
      .map(e => e.injector.get(ViewEstimatesStubComponent))[0];

    expect(viewEstimateStub).toBeDefined();
  });

  it('should NOT display the estimates list view when there are no existing estimates', () => {
    const estimateFacadeStub = TestBed.get(EstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of([]));

    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges();

    const viewEstimateStub: ViewEstimatesStubComponent = testfixture.debugElement
      .queryAll(By.directive(ViewEstimatesStubComponent))
      .map(e => e.injector.get(ViewEstimatesStubComponent))[0];

    expect(viewEstimateStub).toBeUndefined();
  });


  describe('allEstimates$', () => {
    it('should get all estimates and have a created date that we can sort by', () => {
      const estimateFacadeStub = TestBed.get(EstimatesFacade);
      spyOnProperty(estimateFacadeStub, 'allEstimates$')
        .and.returnValue(hot('a|', { a: [
          { createdDate: new Date(2001, 1, 2) },
          { createdDate: new Date(2001, 1, 1) },
          { createdDate: new Date(2001, 1, 3) },
          { createdDate: new Date(2001, 1, 6) }] }))


      expect(estimateFacadeStub.allEstimates$).toBeObservable(hot('a|', { a: [
        { createdDate: new Date(2001, 1, 2) },
          { createdDate: new Date(2001, 1, 1) },
          { createdDate: new Date(2001, 1, 3) },
          { createdDate: new Date(2001, 1, 6) }] }))
    });
  });
});
