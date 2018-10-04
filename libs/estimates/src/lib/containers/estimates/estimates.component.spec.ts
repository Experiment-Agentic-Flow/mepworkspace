import { Store, StoreModule} from 'node_modules/@ngrx/store';
import { estimatesReducer, initialState } from '../../+state/estimates.reducer';
import { EstimatesFacade } from './../../+state/estimates.facade';
import { NewestimateComponent } from './../../components/newestimate/newestimate.component';
import { DevExtremeModule } from 'devextreme-angular';
import { CreateComponent } from './../../components/create/create.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimatesComponent } from './estimates.component';
import { RouterTestingModule} from '@angular/router/testing';
import { Router, RouterOutlet } from "@angular/router";
 

class MockRouter { public navigate() {}; }
describe('EstimatesComponent', () => {
  let component: EstimatesComponent;
  let fixture: ComponentFixture<EstimatesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, DevExtremeModule, StoreModule.forRoot({}),
        StoreModule.forFeature('customer', estimatesReducer, {
          initialState: initialState
        })],
      declarations: [ EstimatesComponent, CreateComponent, NewestimateComponent ],
      providers: [ EstimatesFacade, Store,
   
        { provide: Router,  useClass: MockRouter }
    ] 
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
