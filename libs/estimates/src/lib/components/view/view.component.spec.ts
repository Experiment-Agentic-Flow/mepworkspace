import { Store, StoreModule } from 'node_modules/@ngrx/store';
import { PersistConfigService, Estimate, ConfigureMaterialFacade } from '@hcworkspace/persist';
import { EstimatesFacade } from '@hcworkspace/persist';
import { DevExtremeModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ViewComponent } from './view.component';
import { StartsWithPipe } from './customstart.pipes'
import { HttpClientModule } from '@angular/common/http';
import { of, empty } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { Component, Input } from '@angular/core';
import { hot } from 'jasmine-marbles';

@Component({ selector: 'mep-newestimate', template: '' })
class NewEstimateStubComponent {
  @Input() estimtateEditValues;
}

describe('ViewComponent', () => {
  let component: ViewComponent;
  let fixture: ComponentFixture<ViewComponent>;

  beforeEach(async(() => { 
    const storeStub = { 
      select() {} 
    }
    const estimateFacadeStub = <any>{
      get selectedEstimates$() { return of([]); },
      get loaded$() { return of(); },
      get allEstimates$() { return of([]); },
      loadAll() { },
      createEstimate() { },
      editEstimate() { },
      selectEstimate() { },
      deleteEstimate() { },
      saveEstimates() { },
    };

    const configureMaterialFacadeStub = <any> {
      get allConfigure$() { return of([]); },
      get configureCount$() { return of([]); },
      get loaded$() { return of(); },
      loadAllConfigureMaterialByEstimate() { },
      createConfigure() {},
      deleteConfigure() {},
      editConfigure() {},
    };

    TestBed.configureTestingModule({
      imports: [DevExtremeModule, FormsModule, StoreModule.forRoot({}), HttpClientModule, RouterTestingModule],
      declarations: [ViewComponent, StartsWithPipe, NewEstimateStubComponent],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: PersistConfigService, useValue: {} },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: ConfigureMaterialFacade, useFactory: () => configureMaterialFacadeStub }]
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
      expect(subject.estimates$).toBeTruthy();
    });
  });

  describe('estimates$', () => {
    it('should sort estimates by created date desc', () => {
      const estimateFacadeStub = TestBed.get(EstimatesFacade);
      spyOnProperty(estimateFacadeStub, 'allEstimates$')
        .and.returnValue(hot('a|', { a: [
          { createdDate: new Date(2001, 1, 2) },
          { createdDate: new Date(2001, 1, 1) },
          { createdDate: new Date(2001, 1, 3) },
          { createdDate: new Date(2001, 1, 6) }] }))
    
      const subject = TestBed.createComponent(ViewComponent).componentInstance;

      expect(subject.estimates$).toBeObservable(hot('a|', { a: [
        { createdDate: new Date(2001, 1, 6) },
        { createdDate: new Date(2001, 1, 3) },
        { createdDate: new Date(2001, 1, 2) },
        { createdDate: new Date(2001, 1, 1) }
      ] }));
    });
  });

  it('should set popup visible to true when onEstimateCreated is called', () => {
    component.createEstimate();
    expect(component.popupVisible).toEqual(true);

  });

  it('should set popup visible to false when onEstimateEdited is called', () => {
    component.onEstimateEdited();
    expect(component.popupVisibleEdit).toEqual(false);

  });

  it('showButtons should equal id when called', () => {
    component.showButtonsId = null;
    component.showButtons(1);
    expect(component.showButtonsId).toEqual(1);
  });

  it('hideButtons should equal null when called', () => {
    component.hideButtons();
    expect(component.showButtonsId).toBeNull();
  });

  it('it should select an Estimate when called', () => {
    const estimate: Estimate = {
      id: "123",
      name: "test",
      isDeleted: false,
      systemOfMeasurement: "test",
      projectId: null,
      estimateid: "test",
      estimatorName: "test",
      dueDate: null,
      createdDate: null
    };
    const index = 1;

    const estimateFacadeStub = TestBed.get(EstimatesFacade);
    spyOn(estimateFacadeStub, 'selectEstimate').and.callThrough();
    const configureMaterialFacadeStub = TestBed.get(ConfigureMaterialFacade);    
    spyOn(configureMaterialFacadeStub, 'loadAllConfigureMaterialByEstimate').and.callThrough();
    component.selectEstimate("1");
    
    expect(component.estimates$).toBeTruthy();
    component.selectedEstimate = estimate;      
    component.selectedIndex = index;
    fixture.detectChanges();
  });

  it('editEstimate should edit an Estimate when called', () => {
    component.popupVisibleEdit = false;
    const estimate: Estimate = <any> {
      id: "123",
      name: "test",
      isDeleted: false,
      systemOfMeasurement: "test",
      projectId: null,
      estimateid: "test",
      estimatorName: "test",
      dueDate: null
    };

    const estimateFacadeStub = TestBed.get(EstimatesFacade);
    spyOn(estimateFacadeStub, 'selectEstimate').and.callThrough();

    component.editEstimate(estimate);
    expect(component.estimtateEditFormValues).toEqual(estimate);
    expect(component.popupVisibleEdit).toEqual(true);
    fixture.detectChanges();

  });
});