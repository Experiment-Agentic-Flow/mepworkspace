import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { LayersConfig } from '../config/layersConfig';
import { OrganizerClient } from './organizer.client';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

describe('OrganizerClient', () => {
  const layersConfig: LayersConfig = <any>{
    organizerURI: 'https://org-test.uri.com',
    environmentType: 'test',
  };
  const authenticateApi: AuthenticateApi = <any>{
    accessToken$: EMPTY,
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        OrganizerClient,
        { provide: LayersConfig, useFactory: () => layersConfig },
        { provide: AuthenticateApi, useFactory: () => authenticateApi },
      ],
    })
  );

  it('should be created', () => {
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    expect(orgClient).toBeTruthy();
  });

  it('should populate config when token is defined', () => {
    const authenticateApi: AuthenticateApi = TestBed.inject(AuthenticateApi);
    const TOKEN: string = '1234567890';
    authenticateApi.accessToken$ = of(TOKEN);

    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    expect(orgClient).toBeTruthy();
    expect(orgClient.config).toBeTruthy();

    expect(orgClient.config.serviceUri).toEqual(layersConfig.organizerURI);

    expect(orgClient.config.credentials).toBeTruthy();
    expect(orgClient.config.credentials.token).toEqual(TOKEN);
  });

  test.each([[null], [undefined]])('should NOT populate config when token is undefined', (token: string) => {
    const authenticateApi: AuthenticateApi = TestBed.inject(AuthenticateApi);
    authenticateApi.accessToken$ = of(token);

    const orgClient: OrganizerClient = new OrganizerClient(layersConfig, authenticateApi);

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
