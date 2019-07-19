import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { EulaComponent } from './eula.component';
import { DxPopupModule } from 'devextreme-angular';
import { AuthState } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
describe('EulaComponent', () => {
  let component: EulaComponent;
  let fixture: ComponentFixture<EulaComponent>;
  let storeStub: Store<{ auth: AuthState }>;
  const authState : AuthState = <any>{
    token: null,
    accessToken: null,
    authenticated: true,
    selectedCustomer: null
  };

  const cookieStub = {
    get() {return null},
    set() {return null}
  };

  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(authState); }, dispatch() { } };
    TestBed.configureTestingModule({
      imports: [DxPopupModule, RouterTestingModule],
      declarations: [ EulaComponent ],
      providers: [
        { provide: CookieService, useFactory: () => cookieStub },
        { provide: Store, useFactory: () => storeStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EulaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
