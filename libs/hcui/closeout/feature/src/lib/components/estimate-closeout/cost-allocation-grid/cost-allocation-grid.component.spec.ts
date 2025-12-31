import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Injectable, signal } from '@angular/core';
import { of } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { TranslocoService } from '@jsverse/transloco';
import { CostAllocationGridComponent } from './cost-allocation-grid.component';
import { CostAllocationGridConfig } from './configuration/cost-allocation-grid-config';
import { CostAllocationGridColumnDefinition } from './configuration/cost-allocation-grid-column-definition';

@Injectable()
class MockCostAllocationGridColumnDefinition implements Partial<CostAllocationGridColumnDefinition> {
  getColumns = jest.fn(() => [
    { dataField: 'description', caption: 'Description' },
    { dataField: 'costCategory', caption: 'Cost Category' },
  ]);
}

@Injectable()
class MockCostAllocationGridConfig implements Partial<CostAllocationGridConfig> {
  getGridOptions = jest.fn(() => ({
    dataSource: {},
    keyExpr: 'id',
    columns: [],
    stateStoring: { enabled: true, type: 'localStorage' as const, storageKey: 'test-key' }
  }));
}

@Injectable()
class MockHcuiEstimatesApi implements Partial<HcuiEstimatesApi> {
  estimateWbsTreeList = signal([]);
  currencySymbol$ = of('$');
}

@Injectable()
class MockAuthenticateApi implements Partial<AuthenticateApi> {
  userId = signal('test-user-123');
}

@Injectable()
class MockTranslocoService implements Partial<TranslocoService> {
  translate = jest.fn().mockImplementation(<T = string>(key: string): T => key as T);
  langChanges$ = of('en');
}

describe('CostAllocationGridComponent', () => {
  let component: CostAllocationGridComponent;
  let fixture: ComponentFixture<CostAllocationGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CostAllocationGridComponent],
      providers: [
        { provide: CostAllocationGridColumnDefinition, useClass: MockCostAllocationGridColumnDefinition },
        { provide: CostAllocationGridConfig, useClass: MockCostAllocationGridConfig },
        { provide: HcuiEstimatesApi, useClass: MockHcuiEstimatesApi },
        { provide: AuthenticateApi, useClass: MockAuthenticateApi },
        { provide: TranslocoService, useClass: MockTranslocoService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CostAllocationGridComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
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
});
