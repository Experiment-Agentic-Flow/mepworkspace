import { TestBed, inject } from '@angular/core/testing';

import { CredentialService } from './credential.service';
import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('CredentialService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CredentialService, {provide: PersistConfigService, useValue: {}}]
    });
  });

//   it('should be created', inject([CredentialService], (service: CredentialService) => {
//     expect(service).toBeTruthy();
//   }));
});
