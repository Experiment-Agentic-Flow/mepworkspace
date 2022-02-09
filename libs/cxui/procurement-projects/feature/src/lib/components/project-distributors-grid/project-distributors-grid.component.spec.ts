import { ProjectDistributorsGridConfig } from './configuration/project-distributors-grid-config';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectDistributorsGridComponent } from './project-distributors-grid.component';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { EMPTY, of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import * as dialog from 'devextreme/ui/dialog';

describe('ProjectDistributorsGridComponent', () => {
  let component: ProjectDistributorsGridComponent;
  let fixture: ComponentFixture<ProjectDistributorsGridComponent>;

  beforeEach(async () => {
    const mockGridOptions = <MEPGridOptions>{
      columns: [{ dataField: 'name' }, { dataField: 'distributorId' }],
      toolbarOptions: <any>{},
    };
    const gridConfigStub = MockService(ProjectDistributorsGridConfig, {
      getGridOptions: () => {
        return mockGridOptions;
      },
    });
    const distributorManagementFacadeStub = MockService(DistributorManagementFacade, {
      loadMyDistributors() {},
      myDistributors$: EMPTY,
      distributorDeleted() {},
    });

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ProjectDistributorsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ProjectDistributorsGridConfig, useFactory: () => gridConfigStub },
        { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid options', () => {
    it('should set the grid dataSource', () => {
      const distributors = <any>[
        { name: 'First Distributor', distributorId: '1' },
        { name: 'Second Distributor', distributorId: '2' },
      ];

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      distributorManagementFacade.myDistributors$ = of(distributors);

      const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.dataSource).toEqual(distributors);
    });

    it('should set the right columns for the grid and the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const dataFields = ['name', 'distributorId'];

      dataFields.forEach((dataField, index) => {
        expect(mepGrid.gridOptions.columns[index].dataField).toEqual(dataField);
      });
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });
  });

  it('should call loadMyDistributors, setupGridOptions and setupDatasource on ngOnInit', () => {
    const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
    const distributors = <any>[
      { name: 'First Distributor', distributorId: '1' },
      { name: 'Second Distributor', distributorId: '2' },
    ];
    const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
    const component = fixture.componentInstance;
    const loadMyDistributorsSpy = spyOn(distributorManagementFacade, 'loadMyDistributors');
    const setupDistributorsSpy = spyOn(component, 'setupGridOptions');
    const setupDatasourceSpy = spyOn(component, 'setupDatasource');

    component.ngOnInit();

    expect(loadMyDistributorsSpy).toHaveBeenCalled();
    expect(setupDistributorsSpy).toHaveBeenCalled();
    expect(setupDatasourceSpy).toHaveBeenCalled();
  });

  it('should call next on unsubscribe to terminate subscriptions', () => {
    const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
    const component = fixture.componentInstance;
    const unsubscribeSpy = spyOn(component.unsubscribe, 'next');

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  describe('onDistributorSelected', () => {
    it('should do nothing if distributor is null', () => {
      component.selectedDistributor = null;
      component.onDistributorSelected(null);

      expect(component.selectedDistributor).toBe(null);
    });

    it('should do nothing if distributor length is 0', () => {
      component.selectedDistributor = null;
      const testDistributorArray = [] as MyDistributor[];
      component.onDistributorSelected(testDistributorArray);

      expect(component.selectedDistributor).toBe(null);
    });

    it('should set selected distributor if distributor is not 0', () => {
      component.selectedDistributor = null;
      const testDistributortArray = [
        {
          relationshipId: 'testId',
        },
      ] as MyDistributor[];
      component.onDistributorSelected(testDistributortArray);

      expect(component.selectedDistributor.relationshipId).toEqual('testId');
    });
  });

  describe('deleteDistributor', () => {
    it('should display confirmation before deleting', () => {
      const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
      const distributorManagementFacadeStub = <DistributorManagementFacade>TestBed.inject(DistributorManagementFacade);
      spyOn(distributorManagementFacadeStub, 'distributorDeleted');
      const component = fixture.componentInstance;
      const testDistributor = [
        {
          relationshipId: 'testId',
        },
      ] as MyDistributor[];
      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };

      fixture.detectChanges();

      component.selectedDistributor = testDistributor[0];
      const confirmSpy = ((dialog as any).custom = jasmine.createSpy('custom').and.callFake(() => {
        return { show: () => Promise.resolve(true) };
      }));

      component.deleteDistributor(testDistributor[0]);
      expect(confirmSpy).toHaveBeenCalled();
    });

    it('should not display confirmation if distributor  is not selected ', () => {
      const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
      const distributorManagementFacadeStub = <DistributorManagementFacade>TestBed.inject(DistributorManagementFacade);
      spyOn(distributorManagementFacadeStub, 'distributorDeleted');
      const component = fixture.componentInstance;
      const testDistributor = [
        {
          relationshipId: 'testId',
        },
      ] as MyDistributor[];
      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };
      fixture.detectChanges();

      component.selectedDistributor = null;
      const confirmSpy = ((dialog as any).custom = jasmine.createSpy('custom').and.callFake(() => {
        return { show: () => Promise.resolve(true) };
      }));

      component.deleteDistributor(testDistributor[0]);
      expect(confirmSpy).not.toHaveBeenCalled();
    });

    it('should not display confirmation when  click cancel ', () => {
      const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
      const distributorManagementFacadeStub = <DistributorManagementFacade>TestBed.inject(DistributorManagementFacade);
      spyOn(distributorManagementFacadeStub, 'distributorDeleted');
      const component = fixture.componentInstance;
      const testDistributor = [
        {
          relationshipId: 'testId',
        },
      ] as MyDistributor[];
      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };
      fixture.detectChanges();

      component.selectedDistributor = testDistributor[0];
      const confirmSpy = ((dialog as any).custom = jasmine.createSpy('custom').and.callFake(() => {
        return { show: () => Promise.resolve(false) };
      }));

      component.deleteDistributor(testDistributor[0]);
      expect(confirmSpy).toHaveBeenCalled();
    });

    it('should not display confirmation if showDeleteConfirmationDialog  is null', () => {
      const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
      const distributorManagementFacadeStub = <DistributorManagementFacade>TestBed.inject(DistributorManagementFacade);
      spyOn(distributorManagementFacadeStub, 'distributorDeleted');
      const component = fixture.componentInstance;
      const testDistributor = [
        {
          relationshipId: 'testId',
        },
      ] as MyDistributor[];
      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };
      fixture.detectChanges();

      component.selectedDistributor = testDistributor[0];
      const confirmSpy = ((dialog as any).custom = jasmine.createSpy('custom').and.callFake(() => {
        return { show: () => Promise.resolve(true) };
      }));
      spyOn(component, 'showDeleteConfirmationDialog').and.returnValue(null);
      component.deleteDistributor(testDistributor[0]);
      expect(confirmSpy).not.toHaveBeenCalled();
    });
  });

  it('should call deleteDistributor when the delete icon is clicked', () => {
    fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const testDistributor = [
      {
        relationshipId: 'testId',
      },
    ] as MyDistributor[];
    component.selectedDistributor = testDistributor[0];
    spyOn(component, 'deleteDistributor');

    component.gridOptions.toolbarOptions.items[0].itemClicked(null);

    expect(component.deleteDistributor).toHaveBeenCalled();
  });

  it('should not enable delete button from toolbar if grid row not selected', () => {
    const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    let expected;
    component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
    component.onDistributorSelected([]);

    expect(expected).toBeTruthy();
  });

  it('showDeleteConfirmationDialog sets the correct title, message and labels', () => {
    const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
    const component = fixture.componentInstance;
    const translateService = TestBed.inject(TranslocoService);
    const translateSpy = spyOn(translateService, 'translate');

    component.showDeleteConfirmationDialog();

    expect(translateSpy).toHaveBeenCalledWith(
      'procurementProjects.projectDetails.distributorsGrid.deleteDialogTitleText'
    );
    expect(translateSpy).toHaveBeenCalledWith(
      'procurementProjects.projectDetails.distributorsGrid.deleteDialogMessageText'
    );
    expect(translateSpy).toHaveBeenCalledWith('procurementProjects.projectDetails.distributorsGrid.deleteCancelButton');
    expect(translateSpy).toHaveBeenCalledWith('procurementProjects.projectDetails.distributorsGrid.deleteYesButton');
  });
});
