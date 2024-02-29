import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { ModalModule } from 'ngx-bootstrap/modal';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { OAuthModule } from 'angular-oauth2-oidc';
import { write } from 'fs';
import { StorageService } from './services/storage.service';
import { IdentityService } from './services/identity.service';
import { StateService } from './services/state.service';
import { DataSharingConfig } from '@hcworkspace/analytics-portal/data-sharing';
import { AuthenticationHeaderComponent } from './authentication-header/authentication-header.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AppComponent, AuthenticationHeaderComponent],
      providers: [
        { provide: StorageService, useClass: StorageService },
        { provide: IdentityService, useClass: IdentityService},
        { provide: StateService, useClass: StateService},
        { provide: DataSharingConfig, useClass: DataSharingConfig}
      ],
      imports: [ModalModule.forRoot(), RouterTestingModule.withRoutes([]), HttpClientTestingModule, OAuthModule.forRoot()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'content-command-portal'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('content-command-portal');
  });
});
