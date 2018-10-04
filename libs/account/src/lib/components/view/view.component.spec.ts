import { LicenseConfigService } from '@hcworkspace/license';
//import { LicenseConfigService } from '../config/services/license-config.service';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import {DxDataGridModule} from 'node_modules/devextreme-angular'
import { ViewComponent } from './view.component';
//import { Store, StateObservable, StoreModule } from 'node_modules/@ngrx/store';
import { Store, StoreModule} from 'node_modules/@ngrx/store';
import { userReducer } from '@hcworkspace/authenticate';
import { RestLicenseService } from '@hcworkspace/license';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DevExtremeModule } from 'devextreme-angular';
describe('ViewComponent', () => {
  let component: ViewComponent;
  let fixture: ComponentFixture<ViewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, StoreModule.forRoot({categories: userReducer}),
         HttpClientTestingModule, DevExtremeModule],
      declarations: [ViewComponent],
      //providers: [Store, StateObservable]       
      providers: [Store, RestLicenseService,
      { provide: LicenseConfigService,
        useValue: {}}
       ]
    });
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
