import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService as ProjectFeatureStateServiceInterface } from '../../application-services/state.service';
import { ProjectDistributorsGridConfig } from './configuration/project-distributors-grid-config';
import { ProjectDistributorsGridComponent } from './project-distributors-grid.component';
import { RelationshipResponse } from '@hcworkspace/shared/content/distributor/management/model';
import { State } from '@ngrx/store';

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
      loadRelationships() {},
      deleteRelationship() {},
      relationships$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [ProjectDistributorsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: ProjectDistributorsGridConfig, useFactory: () => gridConfigStub },
        { provide: ProjectFeatureStateServiceInterface, useFactory: () => stateService },
        provideZoneChangeDetection(),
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
      const relationships = <any>{
        items: [
          { distributor: { name: 'First Distributor', id: '1' } },
          { distributor: { name: 'Second Distributor', id: '2' } },
        ],
      };

      const stateService = TestBed.inject(ProjectFeatureStateServiceInterface);
      stateService.relationships$ = of(relationships);

      const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.dataSource).toEqual(relationships.items);
    });

    it('should set the right columns for the grid and the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const dataFields = ['distributor.name', 'distributor.id'];

      dataFields.forEach((dataField, index) => {
        expect(mepGrid.gridOptions.columns[index].dataField).toEqual(dataField);
      });
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });
  });

  describe('onRelationshipSelected', () => {
    it('should do nothing if distributor is null', () => {
      component.selectedDistributor = null;
      component.onRelationshipSelected(null);

      expect(component.selectedDistributor).toBe(null);
    });

    it('should do nothing if distributor length is 0', () => {
      component.selectedDistributor = null;
      const testRelationshipArray = [] as RelationshipResponse[];
      component.onRelationshipSelected(testRelationshipArray);

      expect(component.selectedDistributor).toBe(null);
    });

    it('should set selected distributor if distributor is not 0', () => {
      component.selectedDistributor = null;
      const testRelationshipArray = [
        {
          distributor: {
            id: 'testId',
            name: 'name',
          },
        },
      ] as RelationshipResponse[];
      component.onRelationshipSelected(testRelationshipArray);

      expect(component.selectedDistributor).toEqual(testRelationshipArray[0].distributor);
      expect(component.selectedDistributor.id).toEqual('testId');
      expect(component.selectedDistributor.name).toEqual('name');
    });
  });

  describe('deleteRelationship', () => {
    it('should display confirmation before deleting', () => {
      const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
      const stateServiceStub = <ProjectFeatureStateServiceInterface>TestBed.inject(ProjectFeatureStateServiceInterface);
      spyOn(stateServiceStub, 'deleteRelationship');
      const component = fixture.componentInstance;
      const testRelationship = [
        {
          id: 'testId',
          distributor: {
            id: '1',
            name: 'distributor 1',
          },
        },
      ] as RelationshipResponse[];

      fixture.detectChanges();
      fixture.componentInstance.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };

      component.selectedDistributor = testRelationship[0].distributor;
      const confirmSpy = (component.dialogType.custom = jasmine.createSpy('custom').and.callFake(() => {
        return { show: () => Promise.resolve(true) };
      }));

      component.deleteRelationship(testRelationship[0]);
      expect(confirmSpy).toHaveBeenCalled();
    });

    it('should not display confirmation if distributor  is not selected ', () => {
      const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
      const stateServiceStub = <ProjectFeatureStateServiceInterface>TestBed.inject(ProjectFeatureStateServiceInterface);
      spyOn(stateServiceStub, 'deleteRelationship');
      const component = fixture.componentInstance;
      const testRelationship = [
        {
          id: 'testId',
          distributor: {
            id: '1',
            name: 'distributor 1',
          },
        },
      ] as RelationshipResponse[];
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

      component.deleteRelationship(testRelationship[0]);
      expect(confirmSpy).not.toHaveBeenCalled();
    });

    it('should not display confirmation when  click cancel ', () => {
      const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
      const stateServiceStub = <ProjectFeatureStateServiceInterface>TestBed.inject(ProjectFeatureStateServiceInterface);
      spyOn(stateServiceStub, 'deleteRelationship');
      const component = fixture.componentInstance;
      const testRelationship = [
        {
          id: 'testId',
          distributor: {
            id: '1',
            name: 'distributor 1',
          },
        },
      ] as RelationshipResponse[];
      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };
      fixture.detectChanges();

      component.selectedDistributor = testRelationship[0].distributor;
      const confirmSpy = (component.dialogType.custom = jasmine.createSpy('custom').and.callFake(() => {
        return { show: () => Promise.resolve(false) };
      }));

      component.deleteRelationship(testRelationship[0]);
      expect(confirmSpy).toHaveBeenCalled();
    });

    it('should not display confirmation if showDeleteConfirmationDialog  is null', () => {
      const fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
      const stateServiceStub = <ProjectFeatureStateServiceInterface>TestBed.inject(ProjectFeatureStateServiceInterface);
      spyOn(stateServiceStub, 'deleteRelationship');
      const component = fixture.componentInstance;
      const testRelationship = [
        {
          id: 'testId',
          distributor: {
            id: '1',
            name: 'distributor 1',
          },
        },
      ] as RelationshipResponse[];
      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };
      fixture.detectChanges();

      component.selectedDistributor = testRelationship[0].distributor;
      const confirmSpy = (component.dialogType.custom = jasmine.createSpy('custom').and.callFake(() => {
        return { show: () => Promise.resolve(true) };
      }));
      spyOn(component, 'showDeleteConfirmationDialog').and.returnValue(null);
      component.deleteRelationship(testRelationship[0]);
      expect(confirmSpy).not.toHaveBeenCalled();
    });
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
