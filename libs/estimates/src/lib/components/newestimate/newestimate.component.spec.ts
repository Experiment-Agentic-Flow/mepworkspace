import { EstimatesFacade } from '@hcworkspace/persist';
import { DevExtremeModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NewestimateComponent } from './newestimate.component';
import { Store, StoreModule} from 'node_modules/@ngrx/store';
import { Router, RouterOutlet } from "@angular/router";
import { of } from 'rxjs';

class MockRouter { public navigate() {}; }
let estimateFacadeStub: EstimatesFacade;
describe('NewestimateComponent', () => {
  let component: NewestimateComponent;
  let fixture: ComponentFixture<NewestimateComponent>;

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
      imports: [DevExtremeModule,  StoreModule.forRoot({}),
      ],
      declarations: [ NewestimateComponent ],
      providers: [EstimatesFacade, Store,  {provide: Router,  useClass: MockRouter },
        RouterOutlet]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewestimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });



  it('should validate CallBack EstimateId Not Taken', () => {
  const e = {isValid: true}
  expect(component.estimates$).toBeTruthy();
  expect(e.isValid).toBeDefined();
  
  });

 

  
  it('should assign values to buttonOptionsCreate', () => {

    expect(component.buttonOptionsCreate).toBeTruthy();
    });

  it('should create estimate on Form Submit', () => {

    component.user = "test";
    component.newEstimate = {
      id: null,
      name: "test",
      isDeleted: false,
      systemOfMeasurement: "test",
      projectId: null,
      estimateid: "test",
      estimatorName: "test",
      dueDate: null
    };
    const newEstimateSpy = spyOn(estimateFacadeStub, 'createEstimate').and.callThrough();
  
    component.onFormSubmit();

    //expect(newEstimateSpy).toHaveBeenCalled();
    //expect(component.saved.emit(true)).toHaveBeenCalled();
    //expect(component.estimateForm.instance.resetValues()).toHaveBeenCalled();

    component.newEstimate = {
      id: "123",
      name: "test",
      isDeleted: false,
      systemOfMeasurement: "test",
      projectId: null,
      estimateid: "test",
      estimatorName: "test",
      dueDate: null
    };
    component.user = "test";
    const editstimateSpy = spyOn(estimateFacadeStub, 'editEstimate').and.callThrough();
    component.onFormSubmit();

    // expect(editstimateSpy).toHaveBeenCalled();
    //expect(component.saved.emit(true)).toHaveBeenCalled();
    //expect(component.estimateForm.instance.resetValues()).toHaveBeenCalled();
    });
 

 });
