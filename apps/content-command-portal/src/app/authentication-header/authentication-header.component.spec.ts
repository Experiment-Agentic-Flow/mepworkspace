import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthenticationHeaderComponent } from './authentication-header.component';
import { ModalModule } from 'ngx-bootstrap/modal';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { OAuthModule } from 'angular-oauth2-oidc';

describe('AuthenticationHeaderComponent', () => {
  let component: AuthenticationHeaderComponent;
  let fixture: ComponentFixture<AuthenticationHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AuthenticationHeaderComponent],
      imports: [ModalModule.forRoot(), RouterTestingModule.withRoutes([]), HttpClientTestingModule, OAuthModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthenticationHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
