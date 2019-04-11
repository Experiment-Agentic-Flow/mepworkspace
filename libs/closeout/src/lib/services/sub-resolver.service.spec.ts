import { TestBed } from '@angular/core/testing';

import { SubResolverService } from './sub-resolver.service';
import { Observable } from 'rxjs';
import { CloseoutFacade } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

describe('SubResolverService', () => {
  // beforeEach(() => TestBed.configureTestingModule({}));


  const actions$: Observable<any> = <any>{};

  beforeEach(() => {

    const closeoutFacade: CloseoutFacade = <any>{
      loadSub() { },
      get loadedSub$() { return; },
    };

    const storeStub = {
      dispatch() {}
    }


    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        SubResolverService,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ],
    });
  });


  it('should be created', () => {
    const service: SubResolverService = TestBed.get(SubResolverService);
    expect(service).toBeTruthy();
  });
});
