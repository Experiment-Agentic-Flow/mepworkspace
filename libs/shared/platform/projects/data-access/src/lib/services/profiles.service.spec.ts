import { TestBed } from "@angular/core/testing";
import { ProfilesConfig } from "../config/profilesConfig";
import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing";
import { ProfilesService } from "./profiles.service";
import { AddressRequest, AddressResponse } from "@hcworkspace/shared/platform/projects/model";

describe('ProfilesService', () => {
  beforeEach(() => {
    const config: ProfilesConfig = <any>{};

    TestBed.configureTestingModule({
      imports: [ HttpClientTestingModule ],
      providers: [ ProfilesService, { provide: ProfilesConfig, useFactory: () => config } ]
    });
  });

  it('should be created', () => {
    const profilesService: ProfilesService = TestBed.inject(ProfilesService);
    expect(profilesService).toBeTruthy();
  });

  it('should get the specified address', () => {
    const address = {
      uuid: '123456',
      address: 'address',
      city: 'city',
      country: 'country',
      state: 'state'
    } as AddressResponse

    const config: ProfilesConfig = TestBed.inject(ProfilesConfig);
    config.profilesURI = 'http://profiles.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: ProfilesService = TestBed.inject(ProfilesService);

    const results = [];
    subject.getAddressByUuid('123456').subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne('http://profiles.service/addresses/123456');
    request.flush(address);

    expect(results.length).toEqual(1);
    expect(results[0]).toEqual(address);

    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual('http://profiles.service/addresses/123456');
  });

  it('should return the edited address', () => {
    const updatedAddress = {
      address: 'address',
      city: 'city',
      country: 'country',
      state: 'state'
    } as AddressRequest;

    const config: ProfilesConfig = TestBed.inject(ProfilesConfig);
    config.profilesURI = 'http://profiles.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: ProfilesService = TestBed.inject(ProfilesService);

    const results = [];
    subject.updateAddress('123456', updatedAddress).subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne('http://profiles.service/addresses/123456');
    request.flush(updatedAddress);

    expect(results.length).toEqual(1);
    expect(results[0].body).toEqual(updatedAddress);

    expect(request.request.method).toEqual('PUT');
    expect(request.request.url).toEqual('http://profiles.service/addresses/123456');
    expect(request.request.body).toEqual(updatedAddress);
  });

  it('should delete the address', () => {
    const config: ProfilesConfig = TestBed.inject(ProfilesConfig);
    config.profilesURI = 'http://profiles.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: ProfilesService = TestBed.inject(ProfilesService);

    const results = [];
    subject.deleteAddress('123456').subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne('http://profiles.service/addresses/123456');
    request.flush('');

    expect(results.length).toEqual(1);

    expect(request.request.method).toEqual('DELETE');
    expect(request.request.url).toEqual('http://profiles.service/addresses/123456');
  });

  it('should return the created address', () => {
    const createdAddress = {
      address: 'address',
      city: 'city',
      country: 'country',
      state: 'state',
      postalCode: 'postalCode'
    } as AddressRequest;

    const config: ProfilesConfig = TestBed.inject(ProfilesConfig);
    config.profilesURI = 'http://profiles.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: ProfilesService = TestBed.inject(ProfilesService);

    const results = [];
    subject.createAddress(createdAddress).subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne('http://profiles.service/addresses');
    request.flush(createdAddress);

    expect(results.length).toEqual(1);
    expect(results[0].body).toEqual(createdAddress);

    expect(request.request.method).toEqual('POST');
    expect(request.request.url).toEqual('http://profiles.service/addresses');
    expect(request.request.body).toEqual(createdAddress);
  });
});
