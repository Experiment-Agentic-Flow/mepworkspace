import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CostAllocationGridComponent } from './cost-allocation-grid.component';
import { CostAllocationGridConfig } from './configuration/cost-allocation-grid-config';
import { CostAllocationGridColumnDefinition } from './configuration/cost-allocation-grid-column-definition';

describe('CostAllocationGridComponent', () => {
  let component: CostAllocationGridComponent;
  let fixture: ComponentFixture<CostAllocationGridComponent>;

  beforeEach(async () => {
    const translocoServiceMock = {
      translate: jest.fn((key: string) => key),
      langChanges$: of('en-US')
    };

    const hcuiEstimatesApiMock = {
      currencySymbol$: of('$'),
      estimateWbsTreeList: jest.fn(() => [])
    };

    const authenticateApiMock = {
      userId: jest.fn(() => 'test-user-123')
    };

    await TestBed.configureTestingModule({
      imports: [CostAllocationGridComponent],
      providers: [
        { provide: TranslocoService, useValue: translocoServiceMock },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApiMock },
        { provide: AuthenticateApi, useValue: authenticateApiMock },
        CostAllocationGridConfig,
        CostAllocationGridColumnDefinition
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CostAllocationGridComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize data source', () => {
      component.ngOnInit();
      expect(component.dataSource).toBeDefined();
    });

    it('should initialize grid options', () => {
      component.ngOnInit();
      expect(component.gridOptions).toBeDefined();
      expect(component.gridOptions.dataSource).toBeDefined();
    });

    it('should set per-user storageKey', () => {
      component.ngOnInit();
      expect(component.gridOptions.stateStoring.storageKey).toBe('cost-allocation-grid-user-state-test-user-123');
    });
  });

  describe('initializeDataSource', () => {
    it('should create a DataSource with mock data', () => {
      component['initializeDataSource']();
      expect(component.dataSource).toBeDefined();
    });
  });
});
