import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { AssemblyDetailsGridComponent } from './assembly-details-grid.component';
import { AssemblyDetailsGridConfig } from './configuration/assembly-details-grid-config';

describe('AssemblyDetailsGridComponent', () => {
  let component: AssemblyDetailsGridComponent;
  let fixture: ComponentFixture<AssemblyDetailsGridComponent>;
  const mockGridOptions = <MEPGridOptions>{
    columns: [{ dataField: 'itemDescription' }, { dataField: 'size' }],
    toolbarOptions: <any>{},
  };
  const gridConfigStub = MockService(AssemblyDetailsGridConfig, {
    getGridOptions: () => {
      return mockGridOptions;
    },
  });
  const assembliesServiceStub = MockService(AssembliesService, {
    getAssemblyDetails: () => {
      return [];
    },
  });
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AssemblyDetailsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssemblyDetailsGridConfig, useFactory: () => gridConfigStub },
        { provide: AssembliesService, useFactory: () => assembliesServiceStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    it('should set the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });

    it('should set wordWrapEnabled on true', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.wordWrapEnabled).toEqual(true);
    });

    it('should set scrolling options', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(mepGrid.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
    });

    it('should show row selector to select the row', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.selection.showRowSelector).toEqual(true);
    });
  });
});
