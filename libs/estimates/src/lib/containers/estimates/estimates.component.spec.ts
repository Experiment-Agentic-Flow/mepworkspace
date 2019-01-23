import { Store, StoreModule} from 'node_modules/@ngrx/store';
import { EstimatesFacade } from '@hcworkspace/persist';
import { NewestimateComponent } from './../../components/newestimate/newestimate.component';
import { DevExtremeModule } from 'devextreme-angular';
import { CreateComponent } from '../../components/create/create.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimatesComponent } from './estimates.component';
import { RouterTestingModule} from '@angular/router/testing';
import { Router } from "@angular/router";
import { of } from 'rxjs';
import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { cold, hot, getTestScheduler } from 'jasmine-marbles';

class MockRouter { public navigate() {}; }

@Component({ selector: 'mep-create', template: 'content' })
  class CreateEstimateStubComponent { }

@Component({ selector: 'mep-view', template: 'content' })
class ViewEstimatesStubComponent { }

describe('EstimatesComponent', () => {
  let subject: EstimatesComponent;
  let fixture: ComponentFixture<EstimatesComponent>;
  
  beforeEach(async(() => {
    const estimateFacadeStub = <any>{ 
      get allEstimates$() { return of(); },
      get loaded$() { return of(); } 
    };

    TestBed.configureTestingModule({
      imports: [ RouterTestingModule, DevExtremeModule, StoreModule.forRoot({}) ],
      declarations: [ EstimatesComponent, CreateEstimateStubComponent, ViewEstimatesStubComponent ],
      providers: [ 
        Store,
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub},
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

    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges();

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

  it('should NOT display the create estimate view when estimates are subsequently marked as not loaded', ()=> {
    const estimateFacadeStub = TestBed.get(EstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(hot('-a--b', { a: true, b: false }));
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(hot('-a--b', { a: [{}], b: [] }));

    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges() // Initial subscription
    getTestScheduler().flush(); // Emit values
    testfixture.detectChanges() // Update elements
   
    const createEstimateStub: CreateEstimateStubComponent = testfixture.debugElement
      .queryAll(By.directive(CreateEstimateStubComponent))
      .map(e => e.injector.get(CreateEstimateStubComponent))[0];
    
    expect(createEstimateStub).toBeUndefined();
  });

  it('should display the estimates list view when there are existing estimates', () => {
    const estimateFacadeStub = TestBed.get(EstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of([{ id: 'estimate-id'}]));
    spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(of(true));

    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges();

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
});
