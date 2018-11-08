import { EstimatesConfigService } from './../../config/services/estimates-config.service';
import { RestEstimateService } from '../../../../../persist/src/lib/config/services/rest-estimate.service';
import { Store, StoreModule} from 'node_modules/@ngrx/store';
import { estimatesReducer, initialState } from '../../+state/estimates.reducer';
import { EstimatesFacade } from './../../+state/estimates.facade';
import { DevExtremeModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EditComponent } from './edit.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
 
describe('EditComponent', () => {
  let component: EditComponent;
  let fixture: ComponentFixture<EditComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, DevExtremeModule, StoreModule,  StoreModule.forRoot({}),
        StoreModule.forFeature('estimates', estimatesReducer, {
          initialState: initialState
        })],
      declarations: [ EditComponent ], 
      providers: [EstimatesFacade, Store, RestEstimateService,  
        { provide: EstimatesConfigService,
          useValue: {}}]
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
});
