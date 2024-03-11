import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';
import { ModalModule } from 'ngx-bootstrap/modal';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { OAuthModule } from 'angular-oauth2-oidc';
import { StorageType } from '../models/storage-type';

describe('StorageService', () => {
  let service: StorageService;
  const testValue = 'a1b2c3d4';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: StorageService, useClass: StorageService },
      ],
      imports: [ModalModule.forRoot(), RouterTestingModule.withRoutes([]), HttpClientTestingModule, OAuthModule.forRoot()],
    });
    service = TestBed.inject(StorageService);

  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('setRedirectUrl should set redirectUrl without error', () => {
    service.setRedirectUrl('testValue)');
    const result = service.getRedirectUrl();
    expect(result).toEqual('testValue)');
  });

  it('setCustomerName() should set the customer name without error', () => {
    service.setCustomerName(testValue);
    const result = service.getCustomerName();
    expect(result).toEqual(testValue);
  });

});
