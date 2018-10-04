import { ViewComponent } from './../../components/view/view.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RestLicenseService } from '@hcworkspace/license';
import { AccountComponent } from './account.component';
import { DevExtremeModule } from 'devextreme-angular';
import { Store, StoreModule } from 'node_modules/@ngrx/store';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { userReducer, UserState } from '@hcworkspace/authenticate';
import { LicenseConfigService } from '@hcworkspace/license';
describe('AccountComponent', () => {
  let component: AccountComponent;
  let fixture: ComponentFixture<AccountComponent>;
  let store: Store<UserState>;
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({categories: userReducer}),
        HttpClientTestingModule, DevExtremeModule],
      declarations: [AccountComponent, ViewComponent],
      providers: [Store, RestLicenseService,
        { provide: LicenseConfigService,
          useValue: {}}
         ]
      });
    }));
  

  beforeEach(() => {
    fixture = TestBed.createComponent(AccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  beforeEach(() => {
    store = TestBed.get(Store);
  
    spyOn(store, 'dispatch').and.callThrough();
  
    //fixture = TestBed.createComponent(component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
