import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { AssemblyDetailsGridComponent } from './../assembly-details-grid.component';
import { AssemblyDetailsGridConfig } from './assembly-details-grid-config';

describe('AssembliesGridColumnDefinition', () => {
  let component: AssemblyDetailsGridComponent;
  let fixture: ComponentFixture<AssemblyDetailsGridComponent>;

  beforeEach(async () => {
    const mockGridOptions = <MEPGridOptions>{
      columns: [
        { dataField: 'itemDescription' },
        { dataField: 'size' },
        { dataField: 'base' },
        { dataField: 'quantity' },
      ],
    };
    const gridConfigStub = MockService(AssemblyDetailsGridConfig, {
      getGridOptions: () => {
        return mockGridOptions;
      },
    });

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AssemblyDetailsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssemblyDetailsGridConfig, useFactory: () => gridConfigStub },
      ],
    }).compileComponents();

    it('should create', () => {
      fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component).toBeTruthy();
    });

    describe('Grid options', () => {
      it('should set the right columns for the grid and the editing mode to cell', () => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const dataFields = ['itemDescription', 'size', 'base', 'quantity'];

        dataFields.forEach((dataField, index) => {
          expect(mepGrid.gridOptions.columns[index].dataField).toEqual(dataField);
        });
        expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
      });
    });
  });
});
