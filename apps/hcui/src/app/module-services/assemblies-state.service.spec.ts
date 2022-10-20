import { TestBed } from '@angular/core/testing';
import { CustomerFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { of } from 'rxjs';
import { AssembliesContentProviderFactory } from '../services/factories/assemblies-content-provider.factory';
import { AssembliesStateService } from './assemblies-state.service';

describe('AssembliesStateService', () => {
  beforeEach(() => {
    const customerFacadeStub = {
      get selectedCustomerId$() {
        return of('accountId');
      },
    } as any;

    TestBed.configureTestingModule({
      providers: [
        AssembliesStateService,
        { provide: AssembliesContentProviderFactory, useValue: {} },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesStateService);
    expect(subject).toBeTruthy();
  });

  describe('selectedCustomerId$', () => {
    it('should provide the selectedCustomerId', () => {
      const subject = TestBed.inject(AssembliesStateService);
      const emits = [];
      subject.selectedCustomerId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('accountId');
    });
  });

});
