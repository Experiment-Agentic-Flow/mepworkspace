import { TestBed } from '@angular/core/testing';

import { ProjectsStateService } from './project-state.service';
import { EMPTY, of } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => { }),
    cloneDeep: jest.fn((options) => options),
  };
});

describe('ProjectsStateService', () => {
  const mepAuthenticateFacadeStub = {
    logout: () => {},
    validAuthentication$: EMPTY,
  } as any;

  const licenseFacadeStub = {
    license$: of({
      accountId: '123456',
      sku: 'TEST_SKU',
      uuid: '111',
    }),
  };
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectsStateService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ProjectsStateService);
    expect(subject).toBeTruthy();
  });
});
