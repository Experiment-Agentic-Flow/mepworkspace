import { Store, StoreModule } from 'node_modules/@ngrx/store';
import { PersistConfigService, Estimate, ConfigureMaterialFacade } from '@hcworkspace/persist';
import { EstimatesFacade } from '@hcworkspace/persist';
import { DevExtremeModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ViewComponent } from './view.component';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { Component, Input, Pipe } from '@angular/core';
import { hot } from 'jasmine-marbles';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { StartsWithPipe, ContainsPipe } from './list-filters.pipe';
import { By } from '@angular/platform-browser';

@Component({ selector: 'mep-newestimate', template: '' })
class NewEstimateStubComponent {
  @Input() estimtateEditValues;
}
@Pipe({ name: 'contains' })
class ContainsPipeStub  {
  transform(list: any[], filter: any) {}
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
      imports: [
        FormsModule,
        HttpClientTestingModule,
        RouterTestingModule,
        DevextremeTestDoublesModule

      ],
      declarations: [ViewComponent, ContainsPipeStub, NewEstimateStubComponent],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: PersistConfigService, useValue: {} },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: ConfigureMaterialFacade, useFactory: () => configureMaterialFacadeStub },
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

 
  it('should provide a filter that filters on estimate name set to the search search term', () => {

    // Arrange
    const containsSpy= spyOn(ContainsPipeStub.prototype, 'transform').and.returnValue([]);
    const subject = fixture.componentInstance;
    
    // Act
    subject.onFilterChanged('filter');
    fixture.detectChanges();

    // Assert
    expect(containsSpy).toHaveBeenCalledWith([], { name: 'filter'})
  });
  
  it('should set popup visible to true when onEstimateCreated is called', () => {
    component.createEstimate();
    expect(component.popupVisible).toEqual(true);

  });

  it('should set popup visible to false when onEstimateEdited is called', () => {
    component.onEstimateEdited();
    expect(component.popupVisibleEdit).toEqual(false);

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