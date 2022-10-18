import { using } from 'jasmine-test-cases';
import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { OrganizerClient } from './organizer.client';
import { LayersConfig } from '../config/layersConfig';
import { LayersStateService } from '../application-services/layers-state.service';

describe('OrganizerClient', () => {
  const layersConfig: LayersConfig = <any>{
    organizerURI: 'https://org-test.uri.com',
    environmentType: 'test',
  };
  const layersStateService: LayersStateService = <any>{
    accessToken$: EMPTY,
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        OrganizerClient,
        { provide: LayersConfig, useFactory: () => layersConfig },
        { provide: LayersStateService, useFactory: () => layersStateService },
      ],
    })
  );

  it('should be created', () => {
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    expect(orgClient).toBeTruthy();
  });

  it('should populate config when token is defined', () => {
    const layersStateService: LayersStateService = TestBed.inject(LayersStateService);
    const TOKEN: string = '1234567890';
    layersStateService.accessToken$ = of(TOKEN);

    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    expect(orgClient).toBeTruthy();
    expect(orgClient.config).toBeTruthy();

    expect(orgClient.config.serviceUri).toEqual(layersConfig.organizerURI);

    expect(orgClient.config.credentials).toBeTruthy();
    expect(orgClient.config.credentials.token).toEqual(TOKEN);
  });

  using.cases([null], [undefined]).it('should NOT populate config when token is undefined', (token: string) => {
    const layersStateService: LayersStateService = TestBed.inject(LayersStateService);
    layersStateService.accessToken$ = of(token);

    const orgClient: OrganizerClient = new OrganizerClient(layersConfig, layersStateService);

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
