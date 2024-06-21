import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProfilesService } from './profiles.service';
import { AddressRequest, AddressResponse } from '@hcworkspace/shared/platform/projects/model';
import { PROFILES_BASE_URI } from '@hcworkspace/shared/platform/projects/tokens';
import { SourceEnum } from '@hcworkspace/sxui/procurement-projects/model';

describe('ProfilesService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProfilesService, { provide: PROFILES_BASE_URI, useFactory: () => 'http://profiles.service' }],
    });
  });

  it('should be created', () => {
    const profilesService: ProfilesService = TestBed.inject(ProfilesService);
    expect(profilesService).toBeTruthy();
  });

  it('should get the specified address', () => {
    const address = {
      address: {
        uuid: '123456',
        address1: 'address',
        city: 'city',
        country: 'country',
        stateProvince: 'state',
        postalCode: 'postalCode',
      },
    } as AddressResponse;

    const profilesURI = TestBed.inject(PROFILES_BASE_URI);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: ProfilesService = TestBed.inject(ProfilesService);

    const results = [];
    subject.getAddressByUuid('123456').subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${profilesURI}/v1/addresses/123456`);
    request.flush(address);

    expect(results.length).toEqual(1);
    expect(results[0]).toEqual(address);

    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual(`${profilesURI}/v1/addresses/123456`);
  });

  it('should return the edited address', () => {
    const updatedAddress = {
      address1: '2816 Tranquille Rd, Kamloops, BC V2B 0H9, Канада',
      address2: '2817 Tranquille Rd, Kamloops, BC V2B 0H9, Канада',
      city: 'Kamloops',
      stateProvince: 'British Columbia',
      country: 'Canada',
      postalCode: 'V2B 0H9',
    };

    const expectedPayload = {
      address: {
        address1: '2816 Tranquille Rd, Kamloops, BC V2B 0H9, Канада',
        address2: '2817 Tranquille Rd, Kamloops, BC V2B 0H9, Канада',
        city: 'Kamloops',
        stateProvince: 'British Columbia',
        country: 'Canada',
        postalCode: 'V2B 0H9',
      },
      reference: {
        source: 'Project',
        identifier: 'testId',
      },
    };

    const profilesURI = TestBed.inject(PROFILES_BASE_URI);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: ProfilesService = TestBed.inject(ProfilesService);

    const results = [];
    subject.updateAddress('123456', updatedAddress, 'testId').subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${profilesURI}/v1/addresses/123456`);
    request.flush(updatedAddress);

    expect(results.length).toEqual(1);
    expect(results[0].body).toEqual(updatedAddress);

    expect(request.request.method).toEqual('PUT');
    expect(request.request.url).toEqual(`${profilesURI}/v1/addresses/123456`);
    expect(request.request.body).toEqual(expectedPayload);
  });

  it('should delete the address', () => {
    const profilesURI = TestBed.inject(PROFILES_BASE_URI);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: ProfilesService = TestBed.inject(ProfilesService);

    const results = [];
    subject.deleteAddress('123456').subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${profilesURI}/v1/addresses/123456`);
    request.flush('');

    expect(results.length).toEqual(1);

    expect(request.request.method).toEqual('DELETE');
    expect(request.request.url).toEqual(`${profilesURI}/v1/addresses/123456`);
  });

  it('should return the created address', () => {
    const createdAddress = {
      address1: '2816 Tranquille Rd, Kamloops, BC V2B 0H9, Канада',
      address2: '2817 Tranquille Rd, Kamloops, BC V2B 0H9, Канада',
      city: 'Kamloops',
      stateProvince: 'British Columbia',
      country: 'Canada',
      postalCode: 'V2B 0H9',
    };

    const expectedPayload = {
      address: {
        address1: '2816 Tranquille Rd, Kamloops, BC V2B 0H9, Канада',
        address2: '2817 Tranquille Rd, Kamloops, BC V2B 0H9, Канада',
        city: 'Kamloops',
        stateProvince: 'British Columbia',
        country: 'Canada',
        postalCode: 'V2B 0H9',
      },
      reference: {
        source: 'Project',
        identifier: 'testId',
      },
    };

    const profilesURI = TestBed.inject(PROFILES_BASE_URI);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: ProfilesService = TestBed.inject(ProfilesService);

    const results = [];
    subject.createAddress(createdAddress, 'testId').subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${profilesURI}/v1/addresses`);
    request.flush(createdAddress);

    expect(results.length).toEqual(1);
    expect(results[0].body).toEqual(createdAddress);

    expect(request.request.method).toEqual('POST');
    expect(request.request.url).toEqual(`${profilesURI}/v1/addresses`);
    expect(request.request.body).toEqual(expectedPayload);
  });
});
