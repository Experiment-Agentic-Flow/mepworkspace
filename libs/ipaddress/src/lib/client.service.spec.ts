import { WindowToken } from './window';
import { IpaddressConfigService } from './config/services/ipaddress-config.service';
import { IpaddressConfig } from '@hcworkspace/ipaddress';
import { TestBed } from '@angular/core/testing';
import { ClientService } from './client.service';

describe('ClientService', () => {
  beforeEach(() => {
    const windowMock: Window = <any>{
      fetch() {}
    };

    const ipConfig: IpaddressConfig = <any>{
      ipServiceURI: 'http://ipServiceUriTest'
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: IpaddressConfigService, useFactory: () => ipConfig },
        { provide: WindowToken, useFactory: () => windowMock }
      ]
    });
  });

  it('should be created', () => {
    const service: ClientService = TestBed.get(ClientService);
    expect(service).toBeTruthy();
  });

  it('getUserIp should return the ip from json() result', async () => {
    const service: ClientService = TestBed.get(ClientService);
    const window: Window = TestBed.get(WindowToken);
    const ipAddress = '10.20.30.213';
    const fetchResponse = {
      ok: true,
      json() {
        return { ip: ipAddress };
      }
    };
    const fetchSpy = spyOn(window, 'fetch').and.returnValue(<any>Promise.resolve(fetchResponse));

    await service.getUserIp().then(function(result: any) {
      expect(result.ip).toEqual(ipAddress);
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('getUserIp should return defaultIp response is not OK', async () => {
    const service: ClientService = TestBed.get(ClientService);
    const window: Window = TestBed.get(WindowToken);
    const fetchResponse = {
      ok: false
    };
    const fetchSpy = spyOn(window, 'fetch').and.returnValue(<any>Promise.resolve(fetchResponse));

    await service.getUserIp().then(function(result: any) {
      expect(result.ip).toEqual('0.0.0.0');
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('getUserIp should return defaultIp when an error is catched', async () => {
    const service: ClientService = TestBed.get(ClientService);
    const window: Window = TestBed.get(WindowToken);
    const fetchResponse = {
      ok: true
    };
    const fetchSpy = spyOn(window, 'fetch').and.returnValue(<any>Promise.resolve(fetchResponse));

    await service.getUserIp().then(function(result: any) {
      expect(result.ip).toEqual('0.0.0.0');
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
