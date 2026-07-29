import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { UpdateHistoryGridConfig } from './update-history-grid-config';
import { UpdateHistoryGridColumnDefinition } from './update-history-grid-column-definition';

describe('UpdateHistoryGridConfig', () => {
  let service: UpdateHistoryGridConfig;
  let authenticateApiMock: jest.Mocked<AuthenticateApi>;
  let translocoServiceMock: jest.Mocked<TranslocoService>;
  let columnDefinitionsMock: Partial<UpdateHistoryGridColumnDefinition>;

  const mockUserId = 'user-123';

  beforeEach(() => {
    authenticateApiMock = {
      userId: jest.fn().mockReturnValue(mockUserId),
    } as any;

    translocoServiceMock = {
      translate: jest.fn().mockImplementation((key) => `translated-${key}`),
    } as any;

    columnDefinitionsMock = {
      stage: { dataField: 'transitionStatus' },
      status: { dataField: 'integrationStatus' },
      action: { dataField: 'action' },
      editedBy: { dataField: 'actionBy' },
      date: { dataField: 'actionDateTimeUtc' },
    };

    TestBed.configureTestingModule({
      providers: [
        UpdateHistoryGridConfig,
        { provide: AuthenticateApi, useValue: authenticateApiMock },
        { provide: TranslocoService, useValue: translocoServiceMock },
        { provide: UpdateHistoryGridColumnDefinition, useValue: columnDefinitionsMock },
      ],
    });

    service = TestBed.inject(UpdateHistoryGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getGridOptions', () => {
    it('should have the correct number of columns', () => {
      const options = service.getGridOptions();
      const expectedColumns = [
        columnDefinitionsMock.stage,
        columnDefinitionsMock.status,
        columnDefinitionsMock.action,
        columnDefinitionsMock.editedBy,
        columnDefinitionsMock.date,
      ];

      expect(options.columns).toHaveLength(5);
      expect(options.columns).toEqual(expectedColumns);
    });

    it('should configure state storing with the correct user-specific key', () => {
      const options = service.getGridOptions();
      const expectedKey = `update-history-grid-state-${mockUserId}`;

      expect(options.stateStoring).toMatchObject({
        enabled: true,
        type: 'custom',
        storageKey: expectedKey,
      });
    });

    it('should have correct UI settings (paging, height, scrolling)', () => {
      const options = service.getGridOptions();

      expect(options.paging?.enabled).toBe(false);
      expect(options.pager?.visible).toBe(false);
      expect(options.loadPanel?.enabled).toBe(false);
      expect(options.editing?.allowAdding).toBe(false);
      expect(options.editing?.allowDeleting).toBe(false);
      expect(options.editing?.allowUpdating).toBe(false);
      expect(options.height).toBe('45vh');
      expect(options.scrolling?.showScrollbar).toBe('onHover');
      expect(options.editing?.mode).toBe(undefined);
    });
  });
});
