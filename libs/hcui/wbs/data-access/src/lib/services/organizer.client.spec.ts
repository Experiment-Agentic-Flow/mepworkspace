import { using } from 'jasmine-test-cases';
import { EMPTY, of } from 'rxjs';
import { WbsConfig } from '../config/wbsConfig';
import { TestBed } from '@angular/core/testing';
import { WbsStateService } from '../application-services/wbs-state.service';
import { OrganizerClient } from './organizer.client';

describe('OrganizerClient', () => {
  const wbsConfig: WbsConfig = <any>{
    organizerURI: 'https://org-test.uri.com',
    environmentType: 'test'
  };
  const wbsStateService: WbsStateService = <any>{
    accessToken$: EMPTY
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        OrganizerClient,
        { provide: WbsConfig, useFactory: () => wbsConfig },
        { provide: WbsStateService, useFactory: () => wbsStateService }
      ]
    })
  );

  it('should be created', () => {
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    expect(orgClient).toBeTruthy();
  });

  it('should populate config when token is defined', () => {
    const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
    const TOKEN: string = '1234567890';
    wbsStateService.accessToken$ = of(TOKEN);

    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    expect(orgClient).toBeTruthy();
    expect(orgClient.config).toBeTruthy();

    expect(orgClient.config.serviceUri).toEqual(wbsConfig.organizerURI);

    expect(orgClient.config.credentials).toBeTruthy();
    expect(orgClient.config.credentials.token).toEqual(TOKEN);
  });

  using.cases([null], [undefined]).it('should NOT populate config when token is undefined', (token: string) => {
    const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
    wbsStateService.accessToken$ = of(token);

    const orgClient: OrganizerClient = new OrganizerClient(wbsConfig, wbsStateService);

    expect(orgClient).toBeTruthy();
    expect(orgClient.config).toBeTruthy();

    expect(orgClient.config.credentials).toBeUndefined();
    expect(orgClient.config.serviceUri).toBeDefined(); //serviceUri is always set with default value
  });

  it('should set isAlive on false when ngOnDestroy is called', () => {
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    orgClient.ngOnDestroy();

    expect(orgClient.isAlive).toEqual(false);
  });
});
