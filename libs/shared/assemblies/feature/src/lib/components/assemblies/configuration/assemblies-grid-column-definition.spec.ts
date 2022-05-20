import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { AssembliesGridComponent } from './../assemblies-grid.component';
import { AssembliesGridConfig } from './assemblies-grid-config';

describe('AssembliesGridColumnDefinition', () => {
  let component: AssembliesGridComponent;
  let fixture: ComponentFixture<AssembliesGridComponent>;

  beforeEach(async () => {
    const mockGridOptions = <MEPGridOptions>{
      columns: [
        { dataField: 'description' },
        { dataField: 'creationDate' },
        { dataField: 'createdBy' },
        { dataField: 'modificationDate' },
        { dataField: 'modifiedBy' },
      ],
    };
    const gridConfigStub = MockService(AssembliesGridConfig, {
      getGridOptions: () => {
        return mockGridOptions;
      },
    });

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AssembliesGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssembliesGridConfig, useFactory: () => gridConfigStub },
      ],
    }).compileComponents();

    it('should create', () => {
      fixture = TestBed.createComponent(AssembliesGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component).toBeTruthy();
    });

    describe('Grid options', () => {
      it('should set the right columns for the grid and the editing mode to cell', () => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const dataFields = ['description', 'creationDate', 'createdBy', 'modificationDate', 'modifiedBy'];

        dataFields.forEach((dataField, index) => {
          expect(mepGrid.gridOptions.columns[index].dataField).toEqual(dataField);
        });
        expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
      });
    });
  });
});
