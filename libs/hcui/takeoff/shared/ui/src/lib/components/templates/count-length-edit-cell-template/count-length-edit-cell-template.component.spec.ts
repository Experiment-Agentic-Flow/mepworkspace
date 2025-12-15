import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@jsverse/transloco';
import { CountLengthEditCellTemplateComponent } from './count-length-edit-cell-template.component';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { provideNgReflectAttributes } from '@angular/core';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { featureScopeFactory, featureTranslationImporter } from '../../../transloco.scope';

validateDevExtremeLicense();

describe('CountLengthEditCellTemplateComponent', () => {
  let component: CountLengthEditCellTemplateComponent;
  let fixture: ComponentFixture<CountLengthEditCellTemplateComponent>;
  const scopeLoaderStub = {
    scope: 'takeoffSharedUi',
    loader: {
      en: () =>
        Promise.resolve({
          linkedAnnotation: 'Linked annotation',
          default: { linkedAnnotation: 'Linked annotation' },
        }),
    },
  };

  beforeEach(async () => {
    TestBed.overrideProvider(TRANSLOCO_SCOPE, {
      useValue: scopeLoaderStub,
      multi: true,
    });
    await TestBed.configureTestingModule({
      imports: [
        CountLengthEditCellTemplateComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideNgReflectAttributes()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CountLengthEditCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the annotation icon when there is an annotationGroupId', () => {
    const cell = {
      data: {
        annotationGroupId: 'test123',
        measureType: ItemMeasureType.Length,
        quantity: 3,
      },
      column: { name: 'length' },
    };

    const result = component.showAnnotation(cell);

    expect(result).toBe(true);

    const lookupData = component.loadCellLookupData(cell);
    expect(lookupData.showAnnotationIcon).toBe(true);
  });

  it('should not display the annotation icon when there is no annotationGroupId', () => {
    const cell = {
      data: {
        measureType: ItemMeasureType.Count,
        quantity: 3,
      },
      column: { name: 'count' },
    };

    const result = component.showAnnotation(cell);

    expect(result).toBe(false);

    const lookupData = component.loadCellLookupData(cell);
    expect(lookupData.showAnnotationIcon).toBe(false);
  });

  it('should display the cellText', () => {
    const cell = {
      data: {
        annotationGroupId: 'test123',
        measureType: ItemMeasureType.Count,
        quantity: 3,
      },
      column: { name: 'count' },
    };

    const result = component.loadCellLookupData(cell);

    expect(result.cellText).toBe(3);
    expect(result.isReadOnly).toBe(true);
    expect(result.showAnnotationIcon).toBe(true);
  });

  it('should handle length column for length assemblies', () => {
    const cell = {
      data: {
        assemblyType: AssemblyType.Length,
        assemblyLength: 10,
      },
      column: { name: 'length' },
    };

    const result = component.loadCellLookupData(cell);

    expect(result.cellText).toBe(10);
    expect(result.isReadOnly).toBe(false);
    expect(result.showAnnotationIcon).toBe(false);
  });

  it('should handle length column for length and count assemblies', () => {
    const cell = {
      data: {
        assemblyType: AssemblyType.LengthAndCount,
        assemblyLength: 10,
      },
      column: { name: 'length' },
    };

    const result = component.loadCellLookupData(cell);

    expect(result.cellText).toBe(10);
    expect(result.isReadOnly).toBe(false);
    expect(result.showAnnotationIcon).toBe(false);
  });

  it('should handle length column for item with measure type length', () => {
    const cell = {
      data: {
        measureType: ItemMeasureType.Length,
        quantity: 25,
      },
      column: { name: 'length' },
    };

    const result = component.loadCellLookupData(cell);

    expect(result.cellText).toBe(25);
    expect(result.isReadOnly).toBe(false);
    expect(result.showAnnotationIcon).toBe(false);
  });

  it('should handle count column for count assemblies', () => {
    const cell = {
      data: {
        assemblyType: AssemblyType.Count,
        assemblyCount: 15,
      },
      column: { name: 'count' },
    };
    const result = component.loadCellLookupData(cell);

    expect(result.cellText).toBe(15);
    expect(result.isReadOnly).toBe(false);
    expect(result.showAnnotationIcon).toBe(false);
  });

  it('should handle count column for length and count assemblies', () => {
    const cell = {
      data: {
        assemblyType: AssemblyType.LengthAndCount,
        assemblyCount: 20,
      },
      column: { name: 'count' },
    };

    const result = component.loadCellLookupData(cell);

    expect(result.cellText).toBe(20);
    expect(result.isReadOnly).toBe(false);
    expect(result.showAnnotationIcon).toBe(false);
  });

  it('should handle count column for item with measure type count', () => {
    const cell = {
      data: {
        measureType: ItemMeasureType.Count,
        quantity: 5,
      },
      column: { name: 'count' },
    };

    const result = component.loadCellLookupData(cell);

    expect(result.cellText).toBe(5);
    expect(result.isReadOnly).toBe(false);
    expect(result.showAnnotationIcon).toBe(false);
  });

  it('should set isReadOnlyCell to true when column is length but measure type is not length', () => {
    const cell = {
      data: {
        measureType: 'area',
        quantity: 50,
      },
      column: { name: 'length' },
    };

    const result = component.loadCellLookupData(cell);

    expect(result.cellText).toBe(null);
    expect(result.isReadOnly).toBe(true);
    expect(result.showAnnotationIcon).toBe(false);
  });

  it('should set isReadOnlyCell to true when column is count but measure type is not count', () => {
    const cell = {
      data: {
        measureType: 'area',
        quantity: 50,
      },
      column: { name: 'count' },
    };

    const result = component.loadCellLookupData(cell);

    expect(result.cellText).toBe(null);
    expect(result.isReadOnly).toBe(true);
    expect(result.showAnnotationIcon).toBe(false);
  });

  it('should handle undefined or null data gracefully', () => {
    const cell = {
      data: {
        measureType: 'count',
      },
      column: { name: 'count' },
    };

    const result = component.loadCellLookupData(cell);
    expect(result.cellText).toBe(undefined);
    expect(result.isReadOnly).toBe(false);
    expect(result.showAnnotationIcon).toBe(false);
  });

  it('should correctly round and set values for various inputs', () => {
    const testCases = [
      { input: 100, expected: 100 },
      { input: 5.4467, expected: 5.45 },
      { input: 3.99, expected: 3.99 },
      { input: null, expected: null },
      { input: '7.123', expected: 7.12 },
    ];
    testCases.forEach(({ input, expected }) => {
      const cellInfo = { setValue: jest.fn() };
      component.onDataChange({ value: input }, cellInfo);
      expect(cellInfo.setValue).toHaveBeenCalledWith(expected);
    });
  });

  describe('onEditorInitialized', () => {
    it('should select the input element when editor is initialized', (done) => {
      const selectMock = jest.fn();
      const inputElement = document.createElement('input');
      inputElement.select = selectMock;
      const componentMock = {
        element: jest.fn(() => ({ querySelector: jest.fn(() => inputElement) })),
      };

      component.onEditorInitialized({ component: componentMock });

      requestAnimationFrame(() => {
        expect(componentMock.element).toHaveBeenCalled();
        expect(selectMock).toHaveBeenCalled();
        done();
      });
    });
  });

  describe('Transloco scope helpers', () => {
    it('should expose feature scope factory with loader', () => {
      const scopeProvider = featureScopeFactory();

      expect(scopeProvider.scope).toBe('takeoffSharedUi');
      expect(scopeProvider.loader['en-US']).toBeDefined();
    });

    it('should resolve feature translations via importer', async () => {
      await expect(featureTranslationImporter('en-US', 'i18n')).resolves.toBeDefined();
    });
  });
});
