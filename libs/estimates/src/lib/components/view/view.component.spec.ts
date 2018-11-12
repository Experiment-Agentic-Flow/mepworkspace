import { Store, StoreModule} from 'node_modules/@ngrx/store';
import { estimatesReducer, configureInitialState } from '@hcworkspace/persist';
import { EstimatesFacade } from '@hcworkspace/persist';
import { NewestimateComponent } from './../newestimate/newestimate.component';
import { DevExtremeModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ViewComponent } from './view.component';
import { StartsWithPipe } from './customstart.pipes'



describe('ViewComponent', () => {
  let component: ViewComponent;
  let fixture: ComponentFixture<ViewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule, FormsModule,  StoreModule.forRoot({}),
        StoreModule.forFeature('estimates', estimatesReducer, {
          initialState: configureInitialState
        })],
      declarations: [ ViewComponent, StartsWithPipe, NewestimateComponent ],
      providers: [EstimatesFacade, Store]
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
});
