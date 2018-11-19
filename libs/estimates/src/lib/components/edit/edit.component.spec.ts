import { SaveEstimates } from './../../../../../persist/src/lib/+state/estimates/estimates/estimates.actions';

import { Store, StoreModule} from 'node_modules/@ngrx/store';
import { DevExtremeModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EditComponent } from './edit.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PersistConfigService, EstimatesFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
describe('EditComponent', () => {
  let component: EditComponent;
  let fixture: ComponentFixture<EditComponent>;

  let estimateFacadeStub: EstimatesFacade;
 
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
    }

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, DevExtremeModule, StoreModule,  StoreModule.forRoot({})],
      declarations: [ EditComponent ],
      providers: [ Store, { provide: PersistConfigService, useValue: {}}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onInit', () => {
    it('should assign estimate observables.', () => {
      expect(estimateFacadeStub.loaded$).toBeTruthy();
      expect(estimateFacadeStub.allEstimates$).toBeTruthy();

    const newestimate = {
      id: "123",
      name: "test",
      isDeleted: false,
      systemOfMeasurement: "test",
      projectId: null,
      estimateid: "test",
      estimatorName: "test",
      dueDate: null
    };
    component.estimates.push(newestimate);
    
      expect(component.estimates.length).toBeGreaterThan(0);
    });
  });
  
  it('should set updating to true on row updating', () => {
    const e = {};
    component.updating = false;
    component.onRowUpdating(e);
    expect(component.updating).toEqual(true);
  });


  it('should set updating to true on row inserting', () => {
    const e = {};
    component.updating = false;
    component.onRowInserting(e);
    expect(component.updating).toEqual(true);
  });

  

  it('should set updating to true on row removing', () => {
    const e = {};
    component.updating = false;
    component.onRowRemoving(e);
    expect(component.updating).toEqual(true);
  });

 

  // it('checkForBatchUpdate should save an Estimates when called', () => {
  //   component.updating = true;
  //   const newestimate = {
  //     id: "123",
  //     name: "test",
  //     isDeleted: false,
  //     systemOfMeasurement: "test",
  //     projectId: null,
  //     estimateid: "test",
  //     estimatorName: "test",
  //     dueDate: null
  //   };

  //   const e = {};
    

  //   component.estimates.push(newestimate);
  //   // Need to setup the spy and then construct the component locally otherwise we would miss the call.
  //   const saveEstimatesSpy = spyOn(estimateFacadeStub, 'selectEstimate').and.callThrough();

  //   component.checkForBatchUpdate(e);
  //   expect(saveEstimatesSpy).toHaveBeenCalled();
     

  // });
});
 

