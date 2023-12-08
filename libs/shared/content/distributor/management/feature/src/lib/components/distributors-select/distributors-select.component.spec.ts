import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed, waitForAsync, fakeAsync, tick } from '@angular/core/testing';
import { EMPTY, of, throwError } from 'rxjs';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';

import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorManagementConfig, DistributorManagementFacade, DistributorManagementService } from '@hcworkspace/shared/content/distributor/management/data-access';
import { DistributorsSelectComponent } from './distributors-select.component';
import { DistributorsSelectGridConfig } from './configuration/distributors-select-grid.config';
import { DistributorStatus, MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';

describe('DistributorsSelectComponent', () => {
  let component: DistributorsSelectComponent;
  let fixture: ComponentFixture<DistributorsSelectComponent>;
  const config: DistributorManagementConfig = <any>{};
  const mockApprovedDistributor = [
    {
      distributorId: '1',
      name: 'example1',
      status: DistributorStatus.Approved
    },
    {
      distributorId: '2',
      name: 'example2',
      status: DistributorStatus.Approved
    },
    {
      distributorId: '3',
      name: 'example3',
      status: DistributorStatus.Approved
    },
    {
      distributorId: '4',
      name: 'example4',
      status: DistributorStatus.Approved
    },
  ] as MyDistributor[];

  const mockResponse = {
    items : mockApprovedDistributor,
    itemCount: 4,
    totalPages: 1,
    totalItems: 4,
    pageNumber: 1,
    pageSize: 1
  } as any;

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

      const distributorManagementFacade = MockService(DistributorManagementFacade, {
        loadMyDistributors: () => EMPTY,
        myDistributors$: EMPTY,
        approvedDistributors$: EMPTY,
      });

      TestBed.configureTestingModule({
        imports: [
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            }
          }),
        ],
        declarations: [
          DistributorsSelectComponent,
          MockComponent(MEPGridComponent),
          MockDirective(SpinnerDirective),
        ],
        providers: [
            { provide: DistributorManagementConfig, useFactory: () => config },
          { provide: DistributorsSelectGridConfig, useFactory: () => gridConfigStub },
          { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacade }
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


  describe('distributorsGrid', () => {
    it('grid selection should emit selected distributors', () => {
      const emitSpy = spyOn(component.selectionChanged, 'emit');
      const distributorsMock = <any>[{ distributorId: 'id', name: 'example' }];

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: distributorsMock });

      expect(emitSpy).toHaveBeenCalledWith(distributorsMock);
    });

    it('should show the spinner initially', () => {
      const fixture = TestBed.createComponent(DistributorsSelectComponent);
      fixture.detectChanges();

      const spinnerDirective = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);
      expect(spinnerDirective.mepSpinner).toBeTruthy();
    });

    it('should load approved distributor connections', fakeAsync(() => {
      const fixture = TestBed.createComponent(DistributorsSelectComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      spyOn(distributorManagementFacade, 'loadMyDistributors').withArgs(1).and.returnValue();
      distributorManagementFacade.myDistributors$ = of(mockResponse);

      const approvedDistributors = <any>[
        { distributorId: '1', name: 'example1', status: DistributorStatus.Approved },
        { distributorId: '2', name: 'example2', status: DistributorStatus.Approved },
        { distributorId: '3', name: 'example3', status: DistributorStatus.Approved },
        { distributorId: '4', name: 'example4', status: DistributorStatus.Approved },
      ];

      distributorManagementFacade.approvedDistributors$ = of(approvedDistributors);

      component.loadApprovedDistributors();

      tick(100);

      expect(component.gridOptions.dataSource).toEqual(approvedDistributors);
    }));

    it('should empty list and set total count to 0 on error', () => {
      const fixture = TestBed.createComponent(DistributorsSelectComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      spyOn(distributorManagementFacade, 'loadMyDistributors').and.returnValue();
      distributorManagementFacade.myDistributors$ = of(null);

      component.loadApprovedDistributors();

      expect(component.gridOptions.dataSource).toEqual([]);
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
        translocoService.translateObject = jasmine
          .createSpy('translateObject')
          .and.returnValue('')
          .withArgs('distributorManagement.distributorsGrid.noDataInfographicTitle')
          .and.returnValue('translated-title');

        const fixture = TestBed.createComponent(DistributorsSelectComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.title).toEqual('translated-title');
      });

      it('should set a translate no data infographics message', () => {
        const translocoService = TestBed.inject(TranslocoService);
        translocoService.translateObject = jasmine
          .createSpy('translateObject')
          .and.returnValue('')
          .withArgs('distributorManagement.distributorsGrid.noDataInfographicMessage')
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
