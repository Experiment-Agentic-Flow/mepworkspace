import { IpaddressConfigService } from './config/services/ipaddress-config.service';
import { IpaddressConfig } from '@hcworkspace/ipaddress';
import { TestBed } from '@angular/core/testing';
import { ClientService } from './client.service';

describe('ClientService', () => {
  beforeEach(() => {
    const ipConfig: IpaddressConfig = <any>{
      ipServiceURI: 'http://ipServiceUriTest'
    };

    TestBed.configureTestingModule({
      providers: [{ provide: IpaddressConfigService, useFactory: () => ipConfig }]
    });
  });

  it('should be created', () => {
    const service: ClientService = TestBed.get(ClientService);
    expect(service).toBeTruthy();
  });

  it('getUserIp should return "0.0.0.0" (default address) when an error happened ', async () => {
    const service: ClientService = TestBed.get(ClientService);

    jasmine.createSpy('fetch');

    await service.getUserIp().then(function(result: any) {
      expect(result).toEqual('0.0.0.0');
    });
  });

  xit('getUserIp should return the ip', () => {
    //TODO: can not mock the fetch method?!
    const service: ClientService = TestBed.get(ClientService);

    jasmine.createSpy('fetch').and.returnValue(Promise.resolve(<any>{ ip: '10.20.30.213' }));

    service.getUserIp().then(function(result: any) {
      expect(result).toEqual('10.20.30.213');
    });
  });

  it('getUserIp should return defaultIp response is not OK', async () => {
    const service: ClientService = TestBed.get(ClientService);
    const fetchResponse = {
      ok: false
    };
    jasmine.createSpy('fetch').and.returnValue(Promise.resolve(fetchResponse));

    await service.getUserIp().then(function(result: any) {
      expect(result).toEqual('0.0.0.0');
    });
  });

  it('getUserIp should return defaultIp when an error is catched', async () => {
    const service: ClientService = TestBed.get(ClientService);

    jasmine.createSpy('fetch').and.returnValue(Promise.reject(new Error('fetch Error')));

    await service.getUserIp().then(function(result: any) {
      expect(result).toEqual('0.0.0.0');
    });
  });
});
