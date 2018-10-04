import { Store, StoreModule} from 'node_modules/@ngrx/store';
import { estimatesReducer, initialState } from '../../+state/estimates.reducer';
import { EstimatesFacade } from './../../+state/estimates.facade';
import { DevExtremeModule } from 'devextreme-angular';
import { RouterTestingModule } from "@angular/router/testing";
import { Router, RouterOutlet } from "@angular/router";
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
 
import { EstimatesnavComponent } from './estimatesnav.component';
class MockRouter { public navigate() {}; }

describe('EstimatesnavComponent', () => {
  let component: EstimatesnavComponent;
  let fixture: ComponentFixture<EstimatesnavComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, DevExtremeModule,  StoreModule.forRoot({}),
        StoreModule.forFeature('customer', estimatesReducer, {
          initialState: initialState
        })], 
      declarations: [ EstimatesnavComponent ],
      providers: [ Store,
        {provide: Router,  useClass: MockRouter, EstimatesFacade, Store },
        RouterOutlet
    ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimatesnavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
