import { TestBed } from '@angular/core/testing';

import { LuckinshttpclientService } from './luckinshttpclient.service';
import { HttpBackend } from '@angular/common/http';
import { Injector } from '@angular/core';

describe('LuckinshttpclientService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LuckinshttpclientService,
        {
          provide: HttpBackend,
          useFactory: () => ({})
        },
        {
          provide: Injector,
          useFactory: () => ({})
        }
      ]
    }));

  it('should be created', () => {
    const service: LuckinshttpclientService = TestBed.get(LuckinshttpclientService);
    expect(service).toBeTruthy();
  });
});
