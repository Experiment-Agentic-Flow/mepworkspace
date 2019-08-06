import { TestBed, inject } from '@angular/core/testing';
import { LuckinsHttpClientService } from './luckinshttpclientservice';
import { HttpBackend } from '@angular/common/http';
import { Injector } from '@angular/core';

describe('LuckinsHttpClientService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LuckinsHttpClientService,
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

  it('should be created', inject([LuckinsHttpClientService], (service: LuckinsHttpClientService) => {
    expect(service).toBeTruthy();
  }));
});
