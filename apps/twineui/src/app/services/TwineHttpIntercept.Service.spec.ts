import { TestBed, inject } from '@angular/core/testing';

import { RouterTestingModule } from '@angular/router/testing';
import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
import { LogsFacade } from '@hcworkspace/logger';
import { of } from 'rxjs';
import { TwineHttpInterceptService } from './TwineHttpIntercept.Service';

describe('TwineHttpInterceptService', () => {
  const logsFacade: LogsFacade = <any>{}
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        TwineHttpInterceptService,
        { provide: LogsFacade, useFactory: () => logsFacade }]
    });
  });

  it('should be created', inject([TwineHttpInterceptService], (service: TwineHttpInterceptService) => {
    expect(service).toBeTruthy();
  }));
});
