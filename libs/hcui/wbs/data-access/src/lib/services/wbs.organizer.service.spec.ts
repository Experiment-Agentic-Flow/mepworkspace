import { OrganizerClient } from './organizer.client';
import { TestBed } from '@angular/core/testing';
import { WbsConfig } from '../config/wbsConfig';
import * as TC from 'trimble-connect-sdk';
import { WbsOrganizerService } from './wbs.organizer.service';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { CreateTreeRequest } from 'trimble-connect-sdk';
import { LogsFacade } from '@hcworkspace/logger';

describe('WbsOrganizerService', () => {
  const wbsConfig: WbsConfig = <any>{
    organizerURI: 'https://org-test.uri.com/v1/',
    environmentType: 'test'
  };

  const orgClientStub: OrganizerClient = <any>{
    config: { credentials: { token: '777778888' } },
    createTree() {}
  };

  const logsFacade: LogsFacade = <any>{
    saveLog() {}
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        WbsOrganizerService,
        { provide: WbsConfig, useFactory: () => wbsConfig },
        { provide: OrganizerClient, useFactory: () => orgClientStub },
        { provide: LogsFacade, useFactory: () => logsFacade }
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
      id: null,
      type: 'MEP Estimation WBS',
      name: 'Work Breakdown'
    };
    expect(orgClientSpy).toHaveBeenCalledWith(resultResponse.data.forestId, expectedTreeRequest);
  });
});
