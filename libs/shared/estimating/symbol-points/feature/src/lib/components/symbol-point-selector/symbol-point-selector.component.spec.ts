import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PointStyleViewerComponent } from '@hcworkspace/shared/canvas-framework/feature';
import {
  Annotation,
  AnnotationGroupType,
  AnnotationType,
  CircleStyle,
} from '@hcworkspace/shared/estimating/annotations/model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import {
  SymbolPoint,
  SymbolPointContext,
  SymbolPointContextType,
} from '@hcworkspace/shared/estimating/symbol-points/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SymbolPointSelectorComponent } from './symbol-point-selector.component';

describe('SymbolPointSelectorComponent', () => {
  let component: SymbolPointSelectorComponent;
  let fixture: ComponentFixture<SymbolPointSelectorComponent>;
  let symbolPointsFacade: SymbolPointsFacade;

  let mockSymbolPoints: SymbolPoint[] = [];

  beforeEach(() => {
    mockSymbolPoints = [
      {
        id: 'mock-symbol1',
        name: 'mock-symbol1',
        fileType: 'svg',
        tags: [],
        url: 'mockUrl',
      } as SymbolPoint,
      {
        id: 'mock-symbol2',
        name: 'mock-symbol2',
        fileType: 'svg',
        tags: [],
        url: 'mockUrl',
      } as SymbolPoint,
    ];

    symbolPointsFacade = MockService(SymbolPointsFacade, {
      allSelectedSymbolPoints$: of(mockSymbolPoints),
      activeContext: signal<SymbolPointContext>({ type: SymbolPointContextType.none }),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(FormsModule),
        MockModule(NgSelectModule),
      ],
      declarations: [
        SymbolPointSelectorComponent,
        MockComponent(PointStyleViewerComponent),
        MockComponent(NgSelectComponent),
      ],
      providers: [{ provide: SymbolPointsFacade, useValue: symbolPointsFacade }, provideZoneChangeDetection()],
    });
  });

  function createComponent() {
    fixture = TestBed.createComponent(SymbolPointSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('initialize', () => {
    it('should have set the symbol points list', () => {
      createComponent();

      const expecting = [
        ...mockSymbolPoints.map((sb) => ({
          label: sb.name,
          circleStyle: CircleStyle.symbolPoint,
          symbolPointId: sb.id,
        })),
        { label: 'stylesFeature.style.circle', circleStyle: CircleStyle.circle, symbolPointId: null },
        { label: 'stylesFeature.style.circleOutline', circleStyle: CircleStyle.circleOutline, symbolPointId: null },
        { label: 'stylesFeature.style.cross', circleStyle: CircleStyle.cross, symbolPointId: null },
        { label: 'stylesFeature.style.diagonalCross', circleStyle: CircleStyle.crossDiagonal, symbolPointId: null },
        { label: 'stylesFeature.style.square', circleStyle: CircleStyle.square, symbolPointId: null },
        { label: 'stylesFeature.style.squareOutline', circleStyle: CircleStyle.squareOutline, symbolPointId: null },
        { label: 'stylesFeature.style.triangle', circleStyle: CircleStyle.triangle, symbolPointId: null },
        {
          label: 'stylesFeature.style.triangleOutline',
          circleStyle: CircleStyle.triangleOutline,
          symbolPointId: null,
        },
      ];
      expect(component.allPointStyles).toEqual(expecting);
    });
  });

  describe('ngOnChanges', () => {
    it('should have set the selected point style for selected annotation', () => {
      createComponent();

      [
        AnnotationGroupType.manualCountTakeoff,
        AnnotationGroupType.autoCountTakeoff,
        AnnotationGroupType.lengthTakeoff,
        AnnotationGroupType.arrow,
      ].forEach((groupType) => {
        component.ngOnChanges({
          selectedAnnotations: {
            previousValue: null,
            currentValue: [
              {
                id: 'id_1',
                pointText: 'Text',
                radius: 5,
                opacity: 0.7,
                strokeWidth: 8,
                circleStyle: CircleStyle.crossDiagonal,
                type: AnnotationType.circle,
                groupType,
              } as Annotation,
            ],
            firstChange: false,
            isFirstChange: () => false,
          },
        });

        expect(component.selectedPointStyle).toEqual({
          label: 'stylesFeature.style.diagonalCross',
          circleStyle: CircleStyle.crossDiagonal,
          symbolPointId: null,
        });
      });
    });

    it('should have set the selected point style as null if it is not applicable for selected annotation', () => {
      createComponent();

      component.ngOnChanges({
        selectedAnnotations: {
          previousValue: null,
          currentValue: [
            {
              id: 'id_1',
              pointText: 'Text',
              radius: 5,
              opacity: 0.7,
              strokeWidth: 8,
              circleStyle: CircleStyle.crossDiagonal,
              type: AnnotationType.circle,
              groupType: 'another' as AnnotationGroupType,
            } as Annotation,
          ],
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      expect(component.selectedPointStyle).toBeNull();
    });

    it('should have set the selected point style as symbol point for selected annotation', () => {
      createComponent();

      component.ngOnChanges({
        selectedAnnotations: {
          previousValue: null,
          currentValue: [
            {
              id: 'id_1',
              pointText: 'Text',
              radius: 5,
              opacity: 0.7,
              strokeWidth: 8,
              circleStyle: CircleStyle.symbolPoint,
              symbolPointId: 'mock-symbol2',
              groupType: AnnotationGroupType.manualCountTakeoff,
              type: AnnotationType.circle,
            } as Annotation,
          ],
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      expect(component.selectedPointStyle).toEqual({
        label: 'mock-symbol2',
        circleStyle: CircleStyle.symbolPoint,
        symbolPointId: 'mock-symbol2',
      });
    });
  });

  describe('onSelectedPointStyleChanged()', () => {
    it('should not emit the onPointStyleChanged event if point style is not changed', () => {
      const annotation: Annotation = {
        id: 'id_1',
        pointText: 'Text',
        radius: 5,
        opacity: 0.7,
        strokeWidth: 8,
        circleStyle: CircleStyle.symbolPoint,
        symbolPointId: 'symbolPoint_Id2',
      } as Annotation;

      symbolPointsFacade.allSelectedSymbolPoints$ = of([
        { id: 'symbolPoint_Id1', name: 'symbolPoint_name1' } as SymbolPoint,
        { id: 'symbolPoint_Id2', name: 'symbolPoint_name2' } as SymbolPoint,
        { id: 'symbolPoint_Id3', name: 'symbolPoint_name3' } as SymbolPoint,
      ]);

      createComponent();

      component.ngOnChanges({
        selectedAnnotation: {
          previousValue: annotation,
          currentValue: annotation,
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      const onPointStyleChangedSpy = jest.spyOn(component.onPointStyleChanged, 'emit');

      component.onSelectedPointStyleChanged(component.selectedPointStyle);

      expect(onPointStyleChangedSpy).not.toHaveBeenCalled();
    });

    it('should emit the onPointStyleChanged event when pointStyle value changed', () => {
      const annotation: Annotation = {
        id: 'id_1',
        pointText: 'Text',
        radius: 5,
        opacity: 0.7,
        strokeWidth: 8,
        circleStyle: CircleStyle.symbolPoint,
        symbolPointId: 'symbolPoint_Id2',
      } as Annotation;

      symbolPointsFacade.allSelectedSymbolPoints$ = of([
        { id: 'symbolPoint_Id1', name: 'symbolPoint_name1' } as SymbolPoint,
        { id: 'symbolPoint_Id2', name: 'symbolPoint_name2' } as SymbolPoint,
        { id: 'symbolPoint_Id3', name: 'symbolPoint_name3' } as SymbolPoint,
      ]);

      createComponent();

      component.ngOnChanges({
        selectedAnnotation: {
          previousValue: annotation,
          currentValue: annotation,
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      const onPointStyleChangedSpy = jest.spyOn(component.onPointStyleChanged, 'emit');

      component.onSelectedPointStyleChanged({
        label: 'symbolPoint_name1',
        circleStyle: CircleStyle.symbolPoint,
        symbolPointId: 'symbolPoint_Id1',
      });

      expect(onPointStyleChangedSpy).toHaveBeenCalledWith({
        circleStyle: CircleStyle.symbolPoint,
        symbolPointId: 'symbolPoint_Id1',
      });
    });
  });

  describe('onManageSymbolPoint()', () => {
    it('should have called symbolPointsFacade.toggleManageSymbolPoints', () => {
      createComponent();

      const toggleManageSymbolPointsSpy = jest.spyOn(symbolPointsFacade.activeContext, 'set');

      component.onManageSymbolPoint();

      expect(toggleManageSymbolPointsSpy).toHaveBeenCalledWith({ type: SymbolPointContextType.drawing });
    });
  });
});
