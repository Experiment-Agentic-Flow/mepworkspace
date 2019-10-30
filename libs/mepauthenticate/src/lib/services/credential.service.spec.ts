import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MepCredentialService } from './credential.service';
import { MepAuthConfigService } from '../config/MepAuthConfigService';

describe('CredentialService', () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers: [MepCredentialService, 
      {provide: MepAuthConfigService, useValue: {}}]
  }));

  it('should be created', () => {
    const service: MepCredentialService = TestBed.get(MepCredentialService);
    expect(service).toBeTruthy();
  });
});
