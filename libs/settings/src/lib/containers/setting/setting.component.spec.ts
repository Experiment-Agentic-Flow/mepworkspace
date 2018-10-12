import { EstimatesFacade } from '@hcworkspace/estimates';
import { Store, StoreModule} from 'node_modules/@ngrx/store'
import { estimatesReducer, initialState } from '@hcworkspace/estimates'
import { DevExtremeModule } from 'devextreme-angular';
import { SystemComponent } from './../../components/system/system.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, RouterOutlet } from "@angular/router";
import { SettingComponent } from './setting.component';

class MockRouter { public navigate() {}; }
describe('SettingComponent', () => {
  let component: SettingComponent;
  let fixture: ComponentFixture<SettingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule, StoreModule.forRoot({}),
        StoreModule.forFeature('estimates', estimatesReducer, {
          initialState: initialState
        })],
      declarations: [ SettingComponent, SystemComponent ],
      providers: [  {provide: Router,  useClass: MockRouter }, RouterOutlet, EstimatesFacade, Store ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
