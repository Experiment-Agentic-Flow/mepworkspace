import { EstimatesFacade } from './../../+state/estimates.facade';
import { DevExtremeModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
 
import { NewestimateComponent } from './newestimate.component';
import { Store, StoreModule} from 'node_modules/@ngrx/store';
import { estimatesReducer, initialState } from '../../+state/estimates.reducer';
import { Router, RouterOutlet } from "@angular/router";

class MockRouter { public navigate() {}; }
describe('NewestimateComponent', () => {
  let component: NewestimateComponent;
  let fixture: ComponentFixture<NewestimateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule,  StoreModule.forRoot({}),
        StoreModule.forFeature('estimates', estimatesReducer, {
          initialState: initialState
        })],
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
});
