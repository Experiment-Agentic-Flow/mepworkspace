import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WbsColumnFactory } from '@hcworkspace/hcui/wbs/feature';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimateCloseoutCostAllocationComponent } from './estimate-closeout-cost-allocation.component';
import { CostAllocationGridComponent } from '../cost-allocation-grid/cost-allocation-grid.component';

describe('EstimateCloseoutCostAllocationComponent', () => {
  let component: EstimateCloseoutCostAllocationComponent;
  let fixture: ComponentFixture<EstimateCloseoutCostAllocationComponent>;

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
      imports: [EstimateCloseoutCostAllocationComponent, CostAllocationGridComponent],
      providers: [
        { provide: TranslocoService, useValue: translocoServiceMock },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApiMock },
        { provide: AuthenticateApi, useValue: authenticateApiMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EstimateCloseoutCostAllocationComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
