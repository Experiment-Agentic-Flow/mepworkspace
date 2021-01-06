import { WbsFacade } from './../+state/wbs.facade';
import { OrganizerClient } from './organizer.client';
import { TestBed } from '@angular/core/testing';
import { WbsConfig } from '../config/wbsConfig';
import * as TC from 'trimble-connect-sdk';
import { WbsOrganizerService } from './wbs.organizer.service';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { CreateTreeRequest } from 'trimble-connect-sdk';
import { LogsFacade } from '@hcworkspace/logger';
import { using } from 'jasmine-test-cases';
import { of } from 'rxjs';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

describe('WbsOrganizerService', () => {
  const wbsConfig: WbsConfig = <any>{
    organizerURI: 'https://org-test.uri.com/v1/',
    environmentType: 'test'
  };

  const orgClientStub: OrganizerClient = <any>{
    config: {},
    createTree() {}
  };

  const logsFacade: LogsFacade = <any>{
    saveLog() {}
  };

  const wbsReferenceData: WbsReferenceData = {
    forestId: 'testForest2',
    id: '4567',
    industry: DiscriminatorIndustry.Mechanical,
    region: 'US',
    treeId: '3',
    treeName: 'Work Breakdown'
  };

  const wbsFacade: WbsFacade = <any> {
    getReferenceDataTree() {
      return of(wbsReferenceData)
    }
  }

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        WbsOrganizerService,
        { provide: WbsConfig, useFactory: () => wbsConfig },
        { provide: OrganizerClient, useFactory: () => orgClientStub },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: WbsFacade, useFactory: () => wbsFacade }
      ]
    })
  );

  it('should be created', () => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    expect(service).toBeTruthy();
  });

  it('createCustomerForest should call createTree() using "forestId_environmentType" as forestName', () => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
    orgClient.config.credentials = { token: '12345' };

    const WBS_FOREST = 'testWbsForest_987';
    const resultResponse: TC.ServiceResponse<WbsTreeResponse> = <any>{
      data: {
        forestId: `${WBS_FOREST}_${wbsConfig.environmentType}`
      },
      response: {}
    };

    const orgClientSpy = spyOn(orgClient, 'createTree').and.returnValue(Promise.resolve(resultResponse));
    const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

    service.createCustomerForest(WBS_FOREST).subscribe(serviceResponse => {
      expect(serviceResponse).toBeTruthy();
      expect(serviceResponse).toEqual(resultResponse);
    });

    expect(orgClientSpy).toHaveBeenCalledTimes(1);
    expect(logsFacadeSpy).not.toHaveBeenCalled();

    const expectedTreeRequest: CreateTreeRequest = {
      id: '3',
      type: 'MEP Estimation WBS',
      name: 'Work Breakdown'
    };
    expect(orgClientSpy).toHaveBeenCalledWith(resultResponse.data.forestId, expectedTreeRequest);
  });

  using.cases(null, undefined).it('createCustomerForest should throw error when token is not valid', tokenValue => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const logsFacade: LogsFacade = TestBed.inject(LogsFacade);

    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    orgClient.config.credentials = { token: tokenValue };

    const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

    expect(() => service.createCustomerForest('forestId1001')).toThrowError(
      'WbsOrganizerService setup failed: Organizer Client credentials are not initialized!'
    );

    expect(logsFacadeSpy).toHaveBeenCalledTimes(1);
  });

  using
    .cases(null, undefined)
    .it('createCustomerForest should throw error when credentials are not valid', credentials => {
      const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);

      const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
      orgClient.config.credentials = credentials;

      const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

      expect(() => service.createCustomerForest('forestId1000')).toThrowError(
        'WbsOrganizerService setup failed: Organizer Client credentials are not initialized!'
      );

      expect(logsFacadeSpy).toHaveBeenCalledTimes(1);
    });

    using.cases(null, undefined).it('createCustomerForest should throw error when treeId is not defined', treeId => {
      const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);

      const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
      orgClient.config.credentials = { token: '12345' };
  
     service.wbsReferenceTreeId = treeId;
  
      expect(() => service.createCustomerForest('testForestId')).toThrowError(
        'Workbreakdown Reference Tree Id is not defined'
      );
    });
});
