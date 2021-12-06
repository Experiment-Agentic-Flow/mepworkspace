import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';

import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { DistributorsSelectComponent } from './distributors-select.component';
import { DistributorsSelectGridConfig } from './configuration/distributors-select-grid.config';

describe('DistributorsSelectComponent', () => {
  let component: DistributorsSelectComponent;
  let fixture: ComponentFixture<DistributorsSelectComponent>;

  beforeEach(
    waitForAsync(() => {
      const mockGridOptions = <MEPGridOptions>{
        columns: [{ dataField: 'distributorId' }],
        editing: {},
      };

      const gridConfigStub = MockService(DistributorsSelectGridConfig, {
        getGridOptions: () => {
          return mockGridOptions;
        },
      });

      const distributorManagementFacadeStub = MockService(DistributorManagementFacade, {
        myDistributors$: EMPTY,
        loadMyDistributors() {}
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [
          DistributorsSelectComponent,
          MockComponent(MEPGridComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: DistributorsSelectGridConfig, useFactory: () => gridConfigStub },
          { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub }
        ],
      }).compileComponents();

      fixture = TestBed.createComponent(DistributorsSelectComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load all MyDistributors', () => {
    const distributors = <any>[
      {
        distributorId: '1',
        distributorName: 'Distributor one',
      },
      {
        distributorId: '2',
        distributorName: 'Distributor two',
      },
    ];
    const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
    distributorManagementFacade.myDistributors$ = of(distributors);

    const fixture = TestBed.createComponent(DistributorsSelectComponent);
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    expect(mepGrid.gridOptions.dataSource).toEqual(distributors);
  });

  describe('distributorsGrid', () => {
    it('grid selection should emit selected distributors', () => {
      const emitSpy = spyOn(component.selectDistributors, 'emit');
      const distributorsMock = <any>[{ distributorId: 'id', name: 'example' }];

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: distributorsMock });

      expect(emitSpy).toHaveBeenCalledWith(distributorsMock);
    });

    describe('configuration', () => {
      it('should not allow grid editing', () => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalsy();
      });

      it('should allow multiple selection', () => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.selection.mode).toEqual('multiple');
        expect(mepGrid.gridOptions.selection.allowSelectAll).toBeTruthy();
        expect(mepGrid.gridOptions.selection.showCheckBoxesMode).toEqual('always');
      });
    });

    describe('noDataInfographics', () => {
      it('should set a translate no data infographics title', () => {
        const translocoService = TestBed.inject(TranslocoService);
        translocoService.translate = jasmine
          .createSpy('translate')
          .and.returnValue('')
          .withArgs('en.distributorManagement.distributorsGrid.noDataInfographicTitle', undefined, 'en')
          .and.returnValue('translated-title');

        const fixture = TestBed.createComponent(DistributorsSelectComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.title).toEqual('translated-title');
      });

      it('should set a translate no data infographics message', () => {
        const translocoService = TestBed.inject(TranslocoService);
        translocoService.translate = jasmine
          .createSpy('translate')
          .and.returnValue('')
          .withArgs('en.distributorManagement.distributorsGrid.noDataInfographicMessage', undefined, 'en')
          .and.returnValue('translated-message');

        const fixture = TestBed.createComponent(DistributorsSelectComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.message).toEqual('translated-message');
      });

      it('should configure no data infographics to show always', () => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad).toBeFalsy();
      });
    });
  });
});
