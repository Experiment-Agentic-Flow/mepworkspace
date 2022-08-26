import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import * as dialog from 'devextreme/ui/dialog';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService as ProjectFeatureStateServiceInterface } from '../../application-services/state.service';
import { ProjectDistributorsGridConfig } from './configuration/project-distributors-grid-config';
import { ProjectDistributorsGridComponent } from './project-distributors-grid.component';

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
    const stateService = MockService(ProjectFeatureStateServiceInterface, {
      loadMyDistributors() {},
      myDistributors$: EMPTY,
    });

    const SharedProjectsDesktopUiProjectsFacadeStub = MockService(SharedProjectsDesktopUiProjectsFacade, {
      loadProjectDistributors() {},
      deleteProjectDistributor() {},
      myDistributors$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ProjectDistributorsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ProjectDistributorsGridConfig, useFactory: () => gridConfigStub },
        { provide: ProjectFeatureStateServiceInterface, useFactory: () => stateService },
        { provide: SharedProjectsDesktopUiProjectsFacade, useFactory: () => SharedProjectsDesktopUiProjectsFacadeStub },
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

      const stateService = TestBed.inject(ProjectFeatureStateServiceInterface);
      stateService.myDistributors$ = of(distributors);

      const SharedProjectsDesktopUiProjectsFacade = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      SharedProjectsDesktopUiProjectsFacade.myDistributors$ = of(distributors);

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
      const SharedProjectsDesktopUiProjectsFacadeStub = <SharedProjectsDesktopUiProjectsFacade>TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      spyOn(SharedProjectsDesktopUiProjectsFacadeStub, 'deleteProjectDistributor');
      const component = fixture.componentInstance;
      const testDistributor = [
        {
          relationshipId: 'testId',
        },
      ] as MyDistributor[];

      fixture.detectChanges();
      fixture.componentInstance.mepGrid =  <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };

      component.selectedDistributor = testDistributor[0];
      const confirmSpy = (component.dialogType.custom = jasmine.createSpy('custom').and.callFake(() => {
        return { show: () => Promise.resolve(true) };
      }));

      component.deleteDistributor(testDistributor[0]);
      expect(confirmSpy).toHaveBeenCalled();
    });

    it('should not display confirmation if distributor  is not selected ', () => {
      const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
      const SharedProjectsDesktopUiProjectsFacadeStub = <SharedProjectsDesktopUiProjectsFacade>TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      spyOn(SharedProjectsDesktopUiProjectsFacadeStub, 'deleteProjectDistributor');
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
      const confirmSpy = (component.dialogType.custom = jasmine.createSpy('custom').and.callFake(() => {
        return { show: () => Promise.resolve(true) };
      }));

      component.deleteDistributor(testDistributor[0]);
      expect(confirmSpy).not.toHaveBeenCalled();
    });

    it('should not display confirmation when  click cancel ', () => {
      const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
      const SharedProjectsDesktopUiProjectsFacadeStub = <SharedProjectsDesktopUiProjectsFacade>TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      spyOn(SharedProjectsDesktopUiProjectsFacadeStub, 'deleteProjectDistributor');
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
      const confirmSpy = (component.dialogType.custom = jasmine.createSpy('custom').and.callFake(() => {
        return { show: () => Promise.resolve(false) };
      }));

      component.deleteDistributor(testDistributor[0]);
      expect(confirmSpy).toHaveBeenCalled();
    });

    it('should not display confirmation if showDeleteConfirmationDialog  is null', () => {
      const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
      const SharedProjectsDesktopUiProjectsFacadeStub = <SharedProjectsDesktopUiProjectsFacade>TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      spyOn(SharedProjectsDesktopUiProjectsFacadeStub, 'deleteProjectDistributor');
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
      const confirmSpy = (component.dialogType.custom = jasmine.createSpy('custom').and.callFake(() => {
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
