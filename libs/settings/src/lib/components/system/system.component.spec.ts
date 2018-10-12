import { EstimatesFacade } from '@hcworkspace/estimates';
import { Store, StoreModule} from 'node_modules/@ngrx/store'
import { estimatesReducer, initialState } from '@hcworkspace/estimates'
import { Router, RouterOutlet } from "@angular/router";
import { DevExtremeModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
 
 
import { SystemComponent } from './system.component';
class MockRouter { public navigate() {}; }
describe('SystemComponent', () => {
  let component: SystemComponent;
  let fixture: ComponentFixture<SystemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule, StoreModule.forRoot({}),
        StoreModule.forFeature('estimates', estimatesReducer, {
          initialState: initialState
        })],
      declarations: [ SystemComponent ],
      providers: [  {provide: Router,  useClass: MockRouter }, RouterOutlet, EstimatesFacade, Store ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
