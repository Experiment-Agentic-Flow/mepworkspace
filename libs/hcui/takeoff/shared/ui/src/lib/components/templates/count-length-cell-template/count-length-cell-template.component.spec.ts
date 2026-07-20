import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { CountLengthCellTemplateComponent } from './count-length-cell-template.component';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DxTemplateHost } from 'devextreme-angular';
import { of } from 'rxjs';

describe('CountLengthCellTemplateComponent', () => {
  let fixture: ComponentFixture<CountLengthCellTemplateComponent>;
  let component: CountLengthCellTemplateComponent;

  beforeEach(async () => {
    const translocoServiceStub: Partial<TranslocoService> = {
      selectTranslate: ((key: string) => of(key)) as any,
      translate: ((key: string) => key) as any,
      langChanges$: of(),
      getActiveLang: () => 'en',
      config: { availableLangs: ['en'], defaultLang: 'en', reRenderOnLangChange: false } as any,
    };

    await TestBed.configureTestingModule({
      imports: [CountLengthCellTemplateComponent],
      declarations: [DxTemplateTestDoubleDirective],
      providers: [
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: 'takeoffSharedUi',
            loader: () => of({ linkedAnnotation: 'Linked Annotation' }),
          },
          multi: true,
        },
        { provide: TranslocoService, useValue: translocoServiceStub },
        DxTemplateHost,
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CountLengthCellTemplateComponent);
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
});
