import { TestBed } from '@angular/core/testing';
import { IdentityService } from './identity.service';
import { ModalModule } from 'ngx-bootstrap/modal';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { OAuthModule } from 'angular-oauth2-oidc';
import { DataSharingConfig } from '@hcworkspace/analytics-portal/data-sharing';

describe('IdentityService', () => {
  let service: IdentityService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: IdentityService, useClass: IdentityService},
        { provide: DataSharingConfig, useClass: DataSharingConfig}
      ],
      imports: [ModalModule.forRoot(), RouterTestingModule.withRoutes([]), HttpClientTestingModule, OAuthModule.forRoot()],
    });
    service = TestBed.inject(IdentityService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
