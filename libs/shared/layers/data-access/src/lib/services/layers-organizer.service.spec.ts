import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LayersOrganizerService } from './layers-organizer.service';
import { LayersConfig } from '../config/layersConfig';
import { OrganizerClient } from './organizer.client';
import { LogsFacade } from '@hcworkspace/logger';
import { LayerTreeResponse } from '../models/layerTreeResponse';
import * as TC from 'trimble-connect-sdk';
import { from } from 'rxjs';
import { LayerTreeToCreate } from '../models/layerTreeToCreate';
import { using } from 'jasmine-test-cases';

describe('LayersOrganizerService', () => {
  let service: LayersOrganizerService;

  const layersConfig: LayersConfig = <any>{
    organizerURI: 'https://org-test.uri.com',
    environmentType: 'test'
  };

  const orgClientStub: OrganizerClient = <any>{
    config: {},
    createTree() { },
    listNodes() { },
    getTree() { },
    createNode() { }
  };

  const logsFacade: LogsFacade = <any>{
    saveLog() {},
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, HttpClientTestingModule],
      providers: [
        LayersOrganizerService,
        { provide: LayersConfig, useFactory: () => layersConfig },
        { provide: OrganizerClient, useFactory: () => orgClientStub },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    })
  );

  it('should be created', () => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    expect(service).toBeTruthy();
  });

  it('createTreeWithRetry should call createTree() using "forestId_environmentType" as forestName', () => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
    orgClient.config.credentials = { token: '12345' };

    const LAYERS_FOREST = 'testLayerForest_123';
    const resultResponse: TC.ServiceResponse<LayerTreeResponse> = <any>{
      data: {
        forestId: `${LAYERS_FOREST}_${layersConfig.environmentType}`,
      },
      response: {},
    };

    const serviceSpy = spyOn(service, 'createTree').and.returnValue(from(Promise.resolve(resultResponse)));
    const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

    const layerTreeToCreate: LayerTreeToCreate = {
      forestId: '',
      id: '3',
      treeName: 'Work Breakdown',
      accountPolicyClaim: 'accounIdClaim',
    };
    service.createTreeWithRetry(layerTreeToCreate).subscribe((serviceResponse) => {
      expect(serviceResponse).toBeTruthy();
      expect(serviceResponse).toEqual(resultResponse);
    });

    expect(serviceSpy).toHaveBeenCalledTimes(1);
    expect(logsFacadeSpy).not.toHaveBeenCalled();
  });


  using.cases(null, undefined).it('createTreeWithRetry should throw error when token is not valid', (tokenValue) => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);    
    const logsFacade: LogsFacade = TestBed.inject(LogsFacade);

    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    orgClient.config.credentials = { token: tokenValue };

    const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

    const translocoService = TestBed.inject(TranslocoService);
    const fakeError = 'Failed to authenticate with layers service';
    spyOn(translocoService, 'translate').and.returnValue(fakeError);

    const layerTreeToCreate: LayerTreeToCreate = {
      forestId: '',
      id: '3',
      treeName: 'Work Breakdown',
      accountPolicyClaim: 'accounIdClaim',
    };

    expect(() => service.createTreeWithRetry(layerTreeToCreate)).toThrowError(fakeError);

    expect(logsFacadeSpy).toHaveBeenCalledTimes(1);
  });

});
