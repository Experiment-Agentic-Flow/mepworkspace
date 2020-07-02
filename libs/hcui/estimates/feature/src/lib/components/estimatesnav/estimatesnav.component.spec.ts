import { Store, StoreModule} from 'node_modules/@ngrx/store';
import { RouterTestingModule } from "@angular/router/testing";
import { Router, RouterOutlet } from "@angular/router";
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimatesnavComponent } from './estimatesnav.component';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

class MockRouter { public navigate() {}; }

describe('EstimatesnavComponent', () => {
  let component: EstimatesnavComponent;
  let fixture: ComponentFixture<EstimatesnavComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, DevextremeTestDoublesModule,  StoreModule.forRoot({}),
      ],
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
