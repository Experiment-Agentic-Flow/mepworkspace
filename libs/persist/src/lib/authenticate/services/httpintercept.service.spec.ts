import { TestBed, inject } from '@angular/core/testing';

import { HttpinterceptService } from './httpintercept.service';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
import { LogsFacade } from '@hcworkspace/logger';
import { of } from 'rxjs';

describe('HttpinterceptService', () => {


  const licenseFacade: LicenseFacade = <any> {
    get license$( ) {return of(null);}
  }


  const authFacade: AuthFacade = <any> {
    get token$() {return of('token');}
  }

  const logsFacade: LogsFacade = <any> {
    
  }

  beforeEach(() => {


    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [HttpinterceptService, 

        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: AuthFacade, useFactory: () => authFacade},
        { provide: LogsFacade, useFactory: () => logsFacade}
      
      ]
    });
  });

  it('should be created', inject([HttpinterceptService], (service: HttpinterceptService) => {
    expect(service).toBeTruthy();
  }));
});
