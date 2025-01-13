import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
import { SetProjectsResolverService } from './set-project-resolver.service';

describe('SetProjectsResolverService', () => {
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        SetProjectsResolverService,
        {
          provide: LicenseFacade,
          useFactory: () =>
            MockService(LicenseFacade, {
              license$: of({ accountId: 'ACC_123456', productSku: 'TEST-SKU' } as TrimbleLicense),
            }),
        },
        { provide: Store, useFactory: () => ({ dispatch() {} }) },
        {
          provide: ProjectsFacade,
          useFactory: () =>
            MockService(ProjectsFacade, { setCustomersConnectLicenseId() {}, deleteProject() {}, selectProject() {} }),
        },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const service: SetProjectsResolverService = TestBed.inject(SetProjectsResolverService);
    expect(service).toBeTruthy();
  });

  it('should get the users license then call setCustomersConnectLicenseId on the projects facade', () => {
    const projectsFacade = TestBed.inject(ProjectsFacade);
    const setCustomersSpy = jest.spyOn(projectsFacade, 'setCustomersConnectLicenseId');

    const service = TestBed.inject(SetProjectsResolverService);
    service.resolve();

    expect(setCustomersSpy).toHaveBeenCalledWith('ACC_123456', 'TEST-SKU');
  });
});
