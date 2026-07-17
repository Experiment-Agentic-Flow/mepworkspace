import { By } from '@angular/platform-browser';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync, fakeAsync, tick } from '@angular/core/testing';
import { EMPTY, Subject, of } from 'rxjs';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';

import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { DistributorsSelectComponent } from './distributors-select.component';
import { DistributorsSelectGridConfig } from './configuration/distributors-select-grid.config';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { RelationshipStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

describe('DistributorsSelectComponent', () => {
  let component: DistributorsSelectComponent;
  let fixture: ComponentFixture<DistributorsSelectComponent>;

  const mockApprovedRelationships = [
    {
      id: '1',
      distributor: {
        id: 'distributor-1',
        name: 'example1',
        status: RelationshipStatus.Approved,
      },
    },
    {
      id: '2',
      distributor: {
        id: 'distributor-2',
        name: 'example2',
        status: RelationshipStatus.Approved,
      },
    },
    {
      id: '3',
      distributor: {
        id: 'distributor-3',
        name: 'example3',
        status: RelationshipStatus.Approved,
      },
    },
    {
      id: '4',
      distributor: {
        id: 'distributor-4',
        name: 'example4',
        status: RelationshipStatus.Approved,
      },
    },
  ];

  const mockResponse = {
    items: mockApprovedRelationships,
    itemCount: 4,
    totalPages: 1,
    totalItems: 4,
    pageNumber: 1,
    pageSize: 1,
  } as any;

  beforeEach(waitForAsync(() => {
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
      loadRelationships: () => EMPTY,
      relationships$: EMPTY,
      isLoadedRelationshipFailure$: EMPTY,
    });

    const toastServiceStub = MockService(ToastService, {
      error: () => {},
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [DistributorsSelectComponent, MockComponent(MEPGridComponent), MockDirective(SpinnerDirective)],
      providers: [
        { provide: DistributorsSelectGridConfig, useFactory: () => gridConfigStub },
        { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacade },
        { provide: ToastService, useFactory: () => toastServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributorsSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('distributorsGrid', () => {
    it('grid selection should emit selected distributors', () => {
      const emitSpy = jest.spyOn(component.selectionChanged, 'emit');
      const distributorsMock = <any>[{ distributor: { id: 'id', name: 'example' } }];

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: distributorsMock });

      expect(emitSpy).toHaveBeenCalledWith(<any>[{ distributorId: 'id', name: 'example' }]);
    });

    it('should show the spinner initially', () => {
      const fixture = TestBed.createComponent(DistributorsSelectComponent);
      fixture.detectChanges();

      const spinnerDirective = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);
      expect(spinnerDirective.mepSpinner).toBeTruthy();
    });

    it('should load approved relationship connections', async () => {
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      const loadRelationshipSpy = jest.spyOn(distributorManagementFacade, 'loadRelationships');
      distributorManagementFacade.relationships$ = of(mockResponse);

      const fixture = TestBed.createComponent(DistributorsSelectComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const response = <any>[
        { id: '1', distributor: { id: 'distributor-1', name: 'example1', status: RelationshipStatus.Approved } },
        { id: '2', distributor: { id: 'distributor-2', name: 'example2', status: RelationshipStatus.Approved } },
        { id: '3', distributor: { id: 'distributor-3', name: 'example3', status: RelationshipStatus.Approved } },
        { id: '4', distributor: { id: 'distributor-4', name: 'example4', status: RelationshipStatus.Approved } },
      ];

      await component.loadApprovedRelationships();

      expect(component.gridOptions.dataSource).toEqual(response);
      expect(loadRelationshipSpy).toHaveBeenCalledWith(1, 100, RelationshipStatus.Approved);
    });

    xit('should stop the spinner and display a tost error message when the GET relationship operation failed', fakeAsync(() => {
      let isLoadedRelationshipFailureSubject: Subject<any>;
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest
        .spyOn(translocoService, 'translateObject')
        .mockReturnValue(<any>'Failed to load distributors');

      const toastService = TestBed.inject(ToastService);
      isLoadedRelationshipFailureSubject = new Subject();
      distributorManagementFacade.isLoadedRelationshipFailure$ = isLoadedRelationshipFailureSubject.asObservable();

      jest.spyOn(distributorManagementFacade, 'loadRelationships');
      jest.spyOn(toastService, 'error');

      const fixture = TestBed.createComponent(DistributorsSelectComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      tick(100);

      component.loadApprovedRelationships();
      isLoadedRelationshipFailureSubject.next(true);

      expect(toastService.error).toHaveBeenCalledWith('Failed to load distributors', 'toastError', 4000);
      expect(translocoSpy).toHaveBeenCalledWith('distributorManagement.distributorsGrid.loadDistributorsFailure');
    }));

    it('should empty list and set total count to 0 on error', () => {
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      jest.spyOn(distributorManagementFacade, 'loadRelationships');
      distributorManagementFacade.relationships$ = of(null);

      const fixture = TestBed.createComponent(DistributorsSelectComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.loadApprovedRelationships();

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
        const translocoSpy = jest.spyOn(translocoService, 'translateObject').mockReturnValue('translated-title' as any);

        const fixture = TestBed.createComponent(DistributorsSelectComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.title).toEqual('translated-title');
        expect(translocoSpy).toHaveBeenCalledWith('distributorManagement.distributorsGrid.noDataInfographicTitle');
      });

      it('should set a translate no data infographics message', () => {
        const translocoService = TestBed.inject(TranslocoService);
        const translocoSpy = jest
          .spyOn(translocoService, 'translateObject')
          .mockReturnValue('translated-message' as any);

        const fixture = TestBed.createComponent(DistributorsSelectComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.message).toEqual('translated-message');
        expect(translocoSpy).toHaveBeenCalledWith('distributorManagement.distributorsGrid.noDataInfographicMessage');
      });

      it('should configure no data infographics to show always', () => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad).toBeFalsy();
      });
    });
  });
});
