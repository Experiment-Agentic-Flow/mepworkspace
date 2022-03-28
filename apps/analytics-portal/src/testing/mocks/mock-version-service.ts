import { Injectable } from '@angular/core';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MockVersionService {
  public static mockVersion = '1.2.3-beta.99';

  constructor() { }

  public getVersion() {
    return of({
      // eslint-disable-next-line @typescript-eslint/naming-convention
      PingResponse:
      {
        // eslint-disable-next-line @typescript-eslint/naming-convention
        Version: MockVersionService.mockVersion,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        Environment: 'localhost'
      }
    });
  }

  public getUserServiceVersion() {
    return of({
      environment: 'dev',
      ping: 'connected',
      serviceDescription: '',
      serviceName: '',
      version: MockVersionService.mockVersion
    });
  }

  public getNotificationServiceVersion() {
    return of({
      environment: 'dev',
      ping: 'connected',
      serviceDescription: '',
      serviceName: '',
      version: MockVersionService.mockVersion
    });
  }

  public getReportServiceVersion() {
    return of({
      environment: 'dev',
      ping: 'connected',
      serviceDescription: '',
      serviceName: '',
      version: MockVersionService.mockVersion
    });
  }

  public getEstimationServiceVersion() {
    return of({
      environment: 'dev',
      ping: 'connected',
      serviceDescription: '',
      serviceName: '',
      version: MockVersionService.mockVersion
    });
  }
}
