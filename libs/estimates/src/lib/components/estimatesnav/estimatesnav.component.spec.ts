import { Store, StoreModule} from 'node_modules/@ngrx/store';
import { DevExtremeModule } from 'devextreme-angular';
import { RouterTestingModule } from "@angular/router/testing";
import { Router, RouterOutlet } from "@angular/router";
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimatesnavComponent } from './estimatesnav.component';
import { EstimatesFacade, estimatesReducer, configureInitialState } from '@hcworkspace/persist';
class MockRouter { public navigate() {}; }

describe('EstimatesnavComponent', () => {
  let component: EstimatesnavComponent;
  let fixture: ComponentFixture<EstimatesnavComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, DevExtremeModule,  StoreModule.forRoot({}),
        StoreModule.forFeature('customer', estimatesReducer, {
          initialState: configureInitialState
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
