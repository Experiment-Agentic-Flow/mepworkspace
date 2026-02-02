import { TestBed } from '@angular/core/testing';
import { BranchSearchGridConfig } from './branch-search-grid-config';
import { TranslocoService } from '@jsverse/transloco';
import { BranchSearchGridColumnDefinition } from './branch-search-grid-column-definition';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

describe('BranchSearchGridConfig', () => {
  let service: BranchSearchGridConfig;
  let authenticateApiMock: jest.Mocked<AuthenticateApi>;
  let translocoServiceMock: jest.Mocked<TranslocoService>;
  let columnDefinitionsMock: Partial<BranchSearchGridColumnDefinition>;

  const mockUserId = 'user-123';

  beforeEach(() => {
    authenticateApiMock = {
      userId: jest.fn().mockReturnValue(mockUserId),
    } as any;

    translocoServiceMock = {
      translate: jest.fn().mockImplementation((key) => `translated-${key}`),
    } as any;

    columnDefinitionsMock = {
      branchName: { dataField: 'name' },
      branchId: { dataField: 'id' },
      parentId: { dataField: 'parentId' },
      address: { dataField: 'address' },
      companyPhone: { dataField: 'phone' },
      userName: { dataField: 'user' },
      email: { dataField: 'email' },
      branchType: { dataField: 'type' },
      status: { dataField: 'status' },
      actions: { dataField: 'actions' },
    };

    TestBed.configureTestingModule({
      providers: [
        BranchSearchGridConfig,
        { provide: AuthenticateApi, useValue: authenticateApiMock },
        { provide: TranslocoService, useValue: translocoServiceMock },
        { provide: BranchSearchGridColumnDefinition, useValue: columnDefinitionsMock },
      ],
    });

    service = TestBed.inject(BranchSearchGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getGridOptions', () => {
    it('should return grid options with correct translations', () => {
      const options = service.getGridOptions();

      expect(translocoServiceMock.translate).toHaveBeenCalledWith('branchSearch.grid.noDataText');
      expect(options.noDataText).toBe('translated-branchSearch.grid.noDataText');
    });

    it('should have the correct number of columns', () => {
      const options = service.getGridOptions();
      const expectedColumns = [
        columnDefinitionsMock.branchName,
        columnDefinitionsMock.branchId,
        columnDefinitionsMock.parentId,
        columnDefinitionsMock.address,
        columnDefinitionsMock.companyPhone,
        columnDefinitionsMock.userName,
        columnDefinitionsMock.email,
        columnDefinitionsMock.branchType,
        columnDefinitionsMock.status,
        columnDefinitionsMock.actions,
      ];

      expect(options.columns).toHaveLength(10);
      expect(options.columns).toEqual(expectedColumns);
    });

    it('should configure state storing with the correct user-specific key', () => {
      const options = service.getGridOptions();
      const expectedKey = `branch-search-grid-state-${mockUserId}`;

      expect(options.stateStoring).toMatchObject({
        enabled: true,
        type: 'custom',
        storageKey: expectedKey
      });
    });

    it('should have correct UI settings (paging, height, scrolling)', () => {
      const options = service.getGridOptions();

      expect(options.paging?.enabled).toBe(false);
      expect(options.height).toBe('33vh');
      expect(options.scrolling?.showScrollbar).toBe('onHover');
      expect(options.editing?.mode).toBe('cell');
    });
  });
});