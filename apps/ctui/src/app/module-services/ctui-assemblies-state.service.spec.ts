import { TestBed } from '@angular/core/testing';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { CtuiAssembliesStateService } from './ctui-assemblies-state.service';

describe('CtuiAssembliesStateService', () => {
  beforeEach(() => {
    const customerFacadeStub = {
      get selectedCustomerId$() {
        return of('accountId');
      },
    } as any;

    TestBed.configureTestingModule({
      providers: [
        CtuiAssembliesStateService,
        { provide: ContentProviderFactory, useValue: {} },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(CtuiAssembliesStateService);
    expect(subject).toBeTruthy();
  });

  describe('selectedCustomerId$', () => {
    it('should provide the selectedCustomerId', () => {
      const subject = TestBed.inject(CtuiAssembliesStateService);
      const emits = [];
      subject.selectedCustomerId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('accountId');
    });
  });

});
