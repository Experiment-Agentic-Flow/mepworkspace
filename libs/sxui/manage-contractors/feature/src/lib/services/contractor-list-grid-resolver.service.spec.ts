import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { of, Subject } from 'rxjs';
import { ContractorListGridService } from './contractor-list-grid.service';
import { ContractorListGridResolverService } from './contractor-list-grid-resolver.service';
import * as ManageContractorsActions from '../../../../data-access/src/lib/+state/manage-contractors.actions';

describe('ContractorListGridResolverService', () => {
  let actions$: Subject<any>;
  let contractorListGridService: ContractorListGridService;
  let service: ContractorListGridResolverService;

  const storeStub = {
    dispatch() {
    }
  };

  const contractorListGridServiceStub = {
    loadAllDistributors: () => {
      return of();
    }
  };

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ContractorListGridResolverService,
        { provide: Store, useFactory: () => storeStub },
        { provide: ContractorListGridService, useFactory: () => contractorListGridServiceStub },
        provideMockActions(() => actions$)
      ]
    });
    service = TestBed.inject(ContractorListGridResolverService);
    contractorListGridService = TestBed.inject(ContractorListGridService);
  });


  it('should be created', () => {
    expect(service).toBeTruthy();
  });


  it('should provide success on action loadContractorDetailsSuccess', () => {
    const spy = spyOn(contractorListGridService, 'loadAllDistributors');
    const emits = [];
    service.resolve().subscribe((result) => emits.push(result));

    actions$.next(ManageContractorsActions.loadContractorDetailsSuccess({ contractorDetails: undefined }));

    expect(emits[0]).toEqual(true);
    expect(spy).toHaveBeenCalled();
  });

  it('should provide false on action loadContractorDetailsFailure', () => {
    const emits = [];
    service.resolve().subscribe((result) => emits.push(result));

    actions$.next(ManageContractorsActions.loadContractorDetailsFailure());

    expect(emits[0]).toEqual(false);
  });
});
