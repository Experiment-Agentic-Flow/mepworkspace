import { EMPTY } from 'rxjs';
import { WbsConfig } from './../config/wbsConfig';
import { TestBed } from '@angular/core/testing';
import { WbsOrganizerService } from './wbs.organizer.service';
import { WbsStateService } from '../application-services/wbs-state.service';

describe('WbsOrganizerService', () => {
  const wbsConfig: WbsConfig = <any>{
    organizerURI: 'https://org-test.uri.com',
    environmentType: 'test'
  };
  let wbsStateService: WbsStateService = <any>{
    accessToken$: EMPTY
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        WbsOrganizerService,
        { provide: WbsConfig, useFactory: () => wbsConfig },
        { provide: WbsStateService, useFactory: () => wbsStateService }
      ]
    })
  );

  it('should be created', () => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    expect(service).toBeTruthy();
  });
});
