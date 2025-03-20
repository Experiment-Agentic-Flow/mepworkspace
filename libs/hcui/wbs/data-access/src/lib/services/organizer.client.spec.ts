import { fakeAsync, TestBed } from '@angular/core/testing';
import { ORGANIZER_URI } from '@hcworkspace/hcui/wbs/tokens';
import { EMPTY, of } from 'rxjs';
import { WbsStateService } from '../application-services/wbs-state.service';
import { OrganizerClient } from './organizer.client';

describe('OrganizerClient', () => {
  const wbsStateService: WbsStateService = <any>{
    accessToken$: EMPTY,
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        OrganizerClient,
        { provide: ORGANIZER_URI, useFactory: () => 'https://org-test.uri.com' },
        { provide: WbsStateService, useFactory: () => wbsStateService },
      ],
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

    const organizerURI = TestBed.inject(ORGANIZER_URI) + '/';

    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    expect(orgClient).toBeTruthy();
    expect(orgClient.config).toBeTruthy();

    expect(orgClient.config.serviceUri).toEqual(organizerURI);

    expect(orgClient.config.credentials).toBeTruthy();
    expect(orgClient.config.credentials.token).toEqual(TOKEN);
  });

  const cases = [
    {
      token: null,
    },
    {
      token: undefined,
    },
  ];
  test.each([cases])(
    'should NOT populate config when token is undefined',
    fakeAsync((value) => {
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      wbsStateService.accessToken$ = of(value.token);

      const organizerURI = TestBed.inject(ORGANIZER_URI);

      const orgClient: OrganizerClient = new OrganizerClient(organizerURI, wbsStateService);

      expect(orgClient).toBeTruthy();
      expect(orgClient.config).toBeTruthy();

      expect(orgClient.config.credentials).toBeUndefined();
      expect(orgClient.config.serviceUri).toBeDefined(); //serviceUri is always set with default value
    })
  );

  it('should set isAlive on false when ngOnDestroy is called', () => {
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    orgClient.ngOnDestroy();

    expect(orgClient.isAlive).toEqual(false);
  });
});
