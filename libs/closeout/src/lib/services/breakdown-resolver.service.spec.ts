import { TestBed } from '@angular/core/testing';
import { CloseoutFacade } from '@hcworkspace/persist';
import { BreakdownResolverService } from './breakdown-resolver.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
 
let breakdownResolverService: BreakdownResolverService;
describe('BreakdownResolverService', () => {
  const actions$: Observable<any> = <any>{};

  beforeEach(() =>  { 
  const closeoutFacade: CloseoutFacade = <any>{
    loadBreakdown() { },
    get loadedBreakdown$() { return; },
  };
  const storeStub = {
    dispatch() {}
  }


  TestBed.configureTestingModule({
    imports: [
      HttpClientTestingModule,
    ],
    providers: [
      BreakdownResolverService,
      { provide: CloseoutFacade, useFactory: () => closeoutFacade },
      { provide: Store, useFactory: () => storeStub },
      provideMockActions(() => actions$)
    ],
  });
  breakdownResolverService = TestBed.get(BreakdownResolverService);
});

  it('should be created', () => {
    const service: BreakdownResolverService = TestBed.get(BreakdownResolverService);
    expect(service).toBeTruthy();
  });
});
