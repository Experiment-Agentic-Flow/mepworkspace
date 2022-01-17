import { ProjectDistributorsGridConfig } from './configuration/project-distributors-grid-config';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectDistributorsGridComponent } from './project-distributors-grid.component';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { EMPTY, of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

describe('ProjectDistributorsGridComponent', () => {
  let component: ProjectDistributorsGridComponent;
  let fixture: ComponentFixture<ProjectDistributorsGridComponent>;

  beforeEach(async () => {
    const mockGridOptions = <MEPGridOptions>{
      columns: [{ dataField: 'name' }, { dataField: 'distributorId' }],
    };
    const gridConfigStub = MockService(ProjectDistributorsGridConfig, {
      getGridOptions: () => {
        return mockGridOptions;
      },
    });
    const distributorManagementFacadeStub = MockService(DistributorManagementFacade, {
      loadMyDistributors() {},
      myDistributors$: EMPTY,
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
});
