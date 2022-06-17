import { TestBed } from '@angular/core/testing';

import { VersionService } from './version.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('VersionService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    })
  );

  it('should be created', () => {
    const service: VersionService = TestBed.inject(VersionService);
    expect(service).toBeTruthy();
  });
});
