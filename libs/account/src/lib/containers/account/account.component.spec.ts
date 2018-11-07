import { ViewComponent } from './../../components/view/view.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RestLicenseService } from '@hcworkspace/license';
import { AccountComponent } from './account.component';
import { DevExtremeModule } from 'devextreme-angular';
import { Store, StoreModule } from 'node_modules/@ngrx/store';
import { HttpClientTestingModule } from '@angular/common/http/testing';
//import { AuthState, authreducer } from '@hcworkspace/authenticate';
import { AuthState  } from '@hcworkspace/authenticate';
import { LicenseConfigService } from '@hcworkspace/license';
import { of } from 'rxjs';
describe('AccountComponent', () => {
  let component: AccountComponent;
  let fixture: ComponentFixture<AccountComponent>;
  let storeStub: Store<{ auth: AuthState }>;
  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(); }, dispatch() {} };
    TestBed.configureTestingModule({
      imports: [
     //   StoreModule.forRoot({categories: authreducer}),
        
       HttpClientTestingModule, DevExtremeModule],
      declarations: [AccountComponent, ViewComponent],
      providers: [ { provide: Store, useFactory: () => storeStub }, RestLicenseService, 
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
    storeStub = TestBed.get(Store);
  
    spyOn(storeStub, 'dispatch').and.callThrough();
  
    //fixture = TestBed.createComponent(component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
