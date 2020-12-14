import { OrganizerClient } from './organizer.client';
import { TestBed } from '@angular/core/testing';
import { WbsConfig } from '../config/wbsConfig';
import * as TC from 'trimble-connect-sdk';
import { WbsOrganizerService } from './wbs.organizer.service';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { CreateTreeRequest } from 'trimble-connect-sdk';

describe('WbsOrganizerService', () => {
  const wbsConfig: WbsConfig = <any>{
    organizerURI: 'https://org-test.uri.com/v1/',
    environmentType: 'test'
  };

  let orgClientStub: OrganizerClient = <any>{
    createTree() {}
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        WbsOrganizerService,
        { provide: WbsConfig, useFactory: () => wbsConfig },
        { provide: OrganizerClient, useFactory: () => orgClientStub }
      ]
    })
  );

  it('should be created', () => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    expect(service).toBeTruthy();
  });

  it('createCustomerForest should call createTree() using forestId_environmentType as forestName ', async () => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const orClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const WBS_FOREST = 'testWbsForest_987';
    const resultResponse: TC.ServiceResponse<WbsTreeResponse> = <any>{
      data: {
        forestId: `${WBS_FOREST}_${wbsConfig.environmentType}`
      },
      response: {}
    };

    const orgClientSpy = spyOn(orClient, 'createTree').and.returnValue(Promise.resolve(resultResponse));

    await service.createCustomerForest(WBS_FOREST).then(result => {
      expect(result).toBeTruthy();
      expect(result).toEqual(resultResponse);
    });

    const expectedTreeRequest: CreateTreeRequest = {
      id: null,
      type: 'MEP Estimation WBS',
      name: 'Work Breakdown'
    };

    expect(orgClientSpy).toHaveBeenCalledTimes(1);
    expect(orgClientSpy).toHaveBeenCalledWith(resultResponse.data.forestId, expectedTreeRequest);
  });
});
