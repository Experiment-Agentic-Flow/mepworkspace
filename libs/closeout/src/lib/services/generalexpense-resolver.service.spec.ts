import { TestBed } from '@angular/core/testing';

import { GeneralExpenseResolverService } from './generalexpense-resolver.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { CloseoutFacade } from '@hcworkspace/persist';
let generalExpenseResolverService: GeneralExpenseResolverService;
describe('GeneralexpenseResolverService', () => {
  
  const actions$: Observable<any> = <any>{};
 
  beforeEach(() => {
    const closeoutFacade: CloseoutFacade = <any>{
      loadGeneralExpense() { },
      get loadedGeneralExpense$() { return; },
    };


    const storeStub = {
      dispatch() {}
    }
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        GeneralExpenseResolverService,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ]
    });
    generalExpenseResolverService = TestBed.get(GeneralExpenseResolverService);
  });
 
  it('should be created', () => {
    const service: GeneralExpenseResolverService = TestBed.get(GeneralExpenseResolverService);
    expect(service).toBeTruthy();
  });
});
