import { TestBed } from '@angular/core/testing';

import { LaborResolverService } from './labor-resolver.service';
import { CloseoutFacade } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

describe('LaborResolverService', () => {

  const actions$: Observable<any> = <any>{};

  beforeEach(() => {

    const closeoutFacade: CloseoutFacade = <any>{
      loadLabor() { },
      get loadedLabor$() { return; },
    };

    const storeStub = {
      dispatch() {}
    }


    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        LaborResolverService,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ],
    });
  });

  it('should be created', () => {
    const service: LaborResolverService = TestBed.get(LaborResolverService);
    expect(service).toBeTruthy();
  });
});
