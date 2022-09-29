
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { AssembliesConfig, AssembliesFacade } from '@hcworkspace/shared/assemblies/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';

import { AssemblyDetailsGridComponent } from './../assembly-details-grid.component';
import { AssemblyDetailsGridColumnDefinition } from './assembly-details-grid-column-definition';
import { AssemblyDetailsGridConfig } from './assembly-details-grid-config';

describe('AssembliesGridColumnDefinition', () => {
  let component: AssemblyDetailsGridComponent;
  let fixture: ComponentFixture<AssemblyDetailsGridComponent>;
  const config: AssembliesConfig = {} as any;
  const activatedRouteMock = {
    paramMap: of({
      get: () => {},
    }),
  } as any;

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

    const assembliesFacadeStub = {
      get assemblyItems$() {
        return of();
      },
      loadAssemblyItems() { return of([]);},
      getAssembly(){  return of();}
    }

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, HttpClientTestingModule],
      declarations: [AssemblyDetailsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        AssemblyDetailsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssemblyDetailsGridConfig, useFactory: () => gridConfigStub },
        { provide: AssembliesConfig, useFactory: () => config },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: AssembliesFacade, useValue: assembliesFacadeStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid options', () => {
    it('should set the right columns for the grid and the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const dataFields = ['itemDescription', 'size', 'base', 'quantity.value'];

      dataFields.forEach((dataField, index) => {
        expect(mepGrid.gridOptions.columns[index].dataField).toEqual(dataField);
      });
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });
  });

  describe('quantity custom validation', () => {
    it('should not validate when quantity is zero', () => {
      const eventArg = {
        value: 0,
      };

      const definitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const result = definitions.validateQuantity(eventArg);
      expect(result).toBeFalsy();
    });

    it('should not validate when quantity is smaller than zero', () => {
      const eventArg = {
        value: -9,
      };

      const definitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const result = definitions.validateQuantity(eventArg);
      expect(result).toBeFalsy();
    });

    it('should validate when quantity is greater than zero', () => {
      const eventArg = {
        value: 9,
      };

      const definitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const result = definitions.validateQuantity(eventArg);
      expect(result).toBeTruthy();
    });

    it('should validate quantity when measureType is Count and hasMateria3DImage', () => {
      const eventArg = {
        value: 9,
        data: {
          measureType: 'Count',
          hasMateria3DImage: true,
          quantity: { oldValue: 1, value: 1 },
        },
      };

      const definitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const result = definitions.validateQuantityForCountWith3D(eventArg);
      expect(result).toBeTruthy();
    });

    it('should validate quantity and return true when measureType is not Count or hasMateria3DImage is false', () => {
      const eventArg = {
        value: 9,
        data: {
          measureType: 'Length',
          hasMateria3DImage: true,
          quantity: { oldValue: 1, value: 1 },
        },
      };

      const definitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const result = definitions.validateQuantityForCountWith3D(eventArg);
      expect(result).toBeTruthy();
    });
  });
});
