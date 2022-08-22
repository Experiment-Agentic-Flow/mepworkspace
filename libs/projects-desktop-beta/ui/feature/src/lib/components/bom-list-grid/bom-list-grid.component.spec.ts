import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockService } from 'ng-mocks';

import { BomListGridComponent } from './bom-list-grid.component';
import { BomListGridConfig } from './configuration/bom-list-grid-config';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { projects-desktop-betaProjectsFacade } from '@hcworkspace/projects-desktop-beta/ui/data-access';
import { EMPTY, of } from 'rxjs';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';

describe('BomListGridComponent', () => {
  let component: BomListGridComponent;
  let fixture: ComponentFixture<BomListGridComponent>;

  beforeEach(async () => {
    const mockGridOptions = <MEPGridOptions>{
      columns: [{ dataField: 'name' }, { dataField: 'description' }],
      onContentReady: undefined,
    };
    const gridConfigStub = MockService(BomListGridConfig, {
      getGridOptions: () => {
        return mockGridOptions;
      },
    });
    const projects-desktop-betaProjectsFacade: projects-desktop-betaProjectsFacade = <any>{
      selectedProject$: of(<ProjectResponse>{}),
      boms$: EMPTY,
      loadBoms() {},
    };


    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [BomListGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: BomListGridConfig, useFactory: () => gridConfigStub },
        { provide: projects-desktop-betaProjectsFacade, useFactory: () => projects-desktop-betaProjectsFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BomListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid options', () => {
    it('should set the grid dataSource', () => {
      const boms = <any>[
        { name: 'Bom 1'},
        { name: 'Bom 2'},
      ];
      const projects-desktop-betaProjectsFacade = TestBed.inject(projects-desktop-betaProjectsFacade);
      projects-desktop-betaProjectsFacade.boms$ = of(boms);
      projects-desktop-betaProjectsFacade.selectedProject$ = of(<ProjectResponse>{ name: 'test-project' });
      const fixture = TestBed.createComponent(BomListGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.dataSource).toEqual(boms);
    });

    it('should set the right columns for the grid and the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const dataFields = ['name', 'description'];

      dataFields.forEach((dataField, index) => {
        expect(mepGrid.gridOptions.columns[index].dataField).toEqual(dataField);
      });
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });
  });


  describe('OnContentReady', () => {
    it('should prepare no data text on content ready', fakeAsync(() => {
      const translocoService = TestBed.inject<TranslocoService>(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('procurementProjects.projectDetails.bomListGrid.noData').and.returnValue('noData');
      translateSpy.and.callThrough();

      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
        },
      };

      const fixture = TestBed.createComponent(BomListGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(noDataSpan.innerText).toEqual('noData');
    }));

    it('should not show the no data text when grid have items', () => {
      const grid = document.createElement('div');
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
        },
      };

      const fixture = TestBed.createComponent(BomListGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      expect(grid.innerHTML).toEqual('');
    });
  });
});
