import { StateService } from '../../application-services/state.service';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockService } from 'ng-mocks';

import { BomListAllGridComponent } from './bom-list-all-grid.component';
import { BomListAllGridConfig } from './configuration/bom-list-all-grid-config';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { EMPTY, of } from 'rxjs';
import { BomModel } from "@hcworkspace/sxui/procurement-projects/model";
import { Paginated } from "@hcworkspace/shared/content/distributor/management/model";

describe('BomListAllGridComponent', () => {
  let component: BomListAllGridComponent;
  let fixture: ComponentFixture<BomListAllGridComponent>;
  let sxuiProjectsFacade: SxuiProjectsFacade;

  beforeEach(async () => {
    const mockGridOptions = <MEPGridOptions>{
      columns: [{ dataField: 'name' }, { dataField: 'description' }],
      onContentReady: undefined,
    };

    const gridConfigStub = MockService(BomListAllGridConfig, {
      getGridOptions: () => {
        return mockGridOptions;
      },
    });

    sxuiProjectsFacade = <any>{
      selectedProject$: EMPTY,
      selectedProjectId$: EMPTY,
      isDeleteBomSuccess$: of(),
      isDeleteBomFailure$: of(),
      isDeleteBomLinesSuccess$: EMPTY,
      boms$: EMPTY,
      bomsAll$: EMPTY,
      loadBoms: () => {},
      deleteBom: () => {},
      loadBomLines: () => {},
    };

    const stateServiceStub = MockService(StateService, {
      applicationName: 'app-name',
      isCreateOrdersFailure$: EMPTY,
      isCreateOrdersSuccess$: EMPTY,
      isPublishItemsForDistributorPricingFailure$: EMPTY,
      isPublishItemsForDistributorPricingSuccess$: EMPTY,
      sessionToken$: EMPTY,
      userId$: EMPTY,
      isDigitalOrdersEnabled$: of(false),
      isCreateBomEnabled$: of(true),
      createOrders: () => { },
      publishItemsForDistributorPricing: () => { }
    })

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [BomListAllGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: BomListAllGridConfig, useFactory: () => gridConfigStub },
        { provide: SxuiProjectsFacade, useFactory: () => sxuiProjectsFacade },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BomListAllGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid options', () => {
    it('should set the grid dataSource', () => {
      const mockBom = {
        id: '1',
        name: 'test BOM',
        description: 'Description of the test BOM',
        applicationName: 'MEP',
        createDate: new Date(),
        createdBy: 'John',
        lastUpdatedDate: new Date(),
        projectId: 'id',
        projectName: 'test project'
      };

      const mockBoms = {
        itemCount: 1,
        items: [
          mockBom
        ],
        pageNumber: 1,
        pageSize: 1,
        totalItems: 1,
        totalPages: 1
      };

      sxuiProjectsFacade.bomsAll$ = of(mockBoms);
      const fixture = TestBed.createComponent(BomListAllGridComponent);
      (component as any).setupDatasource();
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.dataSource).toEqual(mockBoms.items);
    });

    it('should set the "No Data" message when there is no data available', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataText).toEqual('en.procurementProjects.projectDetails.bomListGrid.noData');
    });
  });
});
