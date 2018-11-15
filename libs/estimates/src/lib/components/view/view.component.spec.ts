import { Store, StoreModule } from 'node_modules/@ngrx/store';
import { PersistConfigService } from '@hcworkspace/persist';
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
  beforeEach(async(() => {

    estimateFacadeStub = <any>{
      selectedEstimates$: of([]),
      loaded$: of([]),
      allEstimates$: of([]),
      loadAll() {},
      createEstimate() {},
      editEstimate() {},
      selectEstimate() {},
      deleteEstimate() {},
      saveEstimates() {},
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
    });
  });
 
});