import { Store, StoreModule } from 'node_modules/@ngrx/store';
import { PersistConfigService, Estimate, ConfigureMaterialFacade } from '@hcworkspace/persist';
import { EstimatesFacade } from '@hcworkspace/persist';
import { NewestimateComponent } from './../newestimate/newestimate.component';
import { DevExtremeModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ViewComponent } from './view.component';
import { StartsWithPipe } from './customstart.pipes'
import { Router, RouterOutlet } from "@angular/router";
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';

class MockRouter { public navigate() { }; }
describe('ViewComponent', () => {
  let component: ViewComponent;
  let fixture: ComponentFixture<ViewComponent>;
  
  let estimateFacadeStub: EstimatesFacade;
  let configureMaterialFacadeStub: ConfigureMaterialFacade;
  beforeEach(async(() => {
     
    estimateFacadeStub = <any>{
      selectedEstimates$: of([]),
      loaded$: of([]),
      allEstimates$: of([]),
      loadAll() { },
      createEstimate() { },
      editEstimate() { },
      selectEstimate() { },
      deleteEstimate() { },
      saveEstimates() { },
    };
    configureMaterialFacadeStub = <any> {
      allConfigure$: of([]),
      configureCount$: of([]),
      loaded$: of([]),
      loadAll() { },
      createConfigure() {},
      deleteConfigure() {},
      editConfigure() {},
    };

    TestBed.configureTestingModule({
      imports: [DevExtremeModule, FormsModule, StoreModule.forRoot({}), HttpClientModule
      ],
      declarations: [ViewComponent, StartsWithPipe, NewestimateComponent],
      providers: [Store, { provide: Router, useClass: MockRouter },
        RouterOutlet, { provide: PersistConfigService, useValue: {} },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub }]
    })
      .compileComponents();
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
      expect(component.estimatesLoaded$).toBeTruthy();
      expect(component.estimates$).toBeTruthy();
      expect(estimateFacadeStub.loaded$).toBeTruthy();
      expect(estimateFacadeStub.allEstimates$).toBeTruthy();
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
      dueDate: null
    };
    const index = 1;
    spyOn(estimateFacadeStub, 'selectEstimate').and.callThrough();
    spyOn(configureMaterialFacadeStub, 'loadAll').and.callThrough();
    component.selectEstimate(index);
    expect(component.estimates$).toBeTruthy();
    component.selectedEstimate = estimate;      
    component.selectedIndex = index;
    fixture.detectChanges();
    //expect(selectEstimateSpy).toHaveBeenCalled();
    //expect(configureLoadAllSpy).toHaveBeenCalled();
  });

  it('editEstimate should edit an Estimate when called', () => {
    component.popupVisibleEdit = false;
    const estimate: Estimate = {
      id: "123",
      name: "test",
      isDeleted: false,
      systemOfMeasurement: "test",
      projectId: null,
      estimateid: "test",
      estimatorName: "test",
      dueDate: null
    };
 
   spyOn(estimateFacadeStub, 'selectEstimate').and.callThrough();

    component.editEstimate(estimate);
    //expect(selectEstimateSpy).toHaveBeenCalled();
    expect(component.estimtateEditFormValues).toEqual(estimate);
    expect(component.popupVisibleEdit).toEqual(true);
    fixture.detectChanges();

  });
});