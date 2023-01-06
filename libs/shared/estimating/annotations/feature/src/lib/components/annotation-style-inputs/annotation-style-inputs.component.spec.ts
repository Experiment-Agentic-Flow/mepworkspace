import { Directive, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CANVAS_OBJECT_GROUP_TYPE, CANVAS_OBJECT_TYPE } from '@hcworkspace/shared/canvas-framework/model';
import { CIRCLE_STYLES } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { hot } from 'jasmine-marbles';
import { PointStyleViewerComponent } from 'libs/shared/canvas-framework/feature/src/lib/components/point-style-viewer/point-style-viewer.component';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { AnnotationStyleInputsComponent } from './annotation-style-inputs.component';
const { GROUP_TYPE } = AnnotationsConstants;

@Directive({ selector: '[formGroup]' })
class FormGroupStubDirective {
  @Input() formGroup;
}

describe('AnnotationStyleInputsComponent', () => {
  let component: AnnotationStyleInputsComponent;
  let fixture: ComponentFixture<AnnotationStyleInputsComponent>;
  let annotationsFacade: AnnotationsFacade;
  let symbolPointsFacade: SymbolPointsFacade;

  const mockSymbolPoints = [
    {
      id: 'mock-symbol1',
      name: 'mock-symbol1',
      fileType: 'svg',
      tags: [],
      url: 'mockUrl',
    },
    {
      id: 'mock-symbol2',
      name: 'mock-symbol2',
      fileType: 'svg',
      tags: [],
      url: 'mockUrl',
    },
  ];

  beforeEach(async () => {
    component = undefined;
    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = EMPTY;
    annotationsFacade.selectedAnnotationIds$ = EMPTY;
    annotationsFacade.annotationGroupType$ = EMPTY;

    symbolPointsFacade = MockService(SymbolPointsFacade);
    spyOnAllFunctions(symbolPointsFacade);
    symbolPointsFacade.selectedSymbolPoints$ = of(mockSymbolPoints);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        FormsModule,
        MockModule(DxSelectBoxModule),
        MockModule(DxTextBoxModule),
        ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),
      ],
      declarations: [AnnotationStyleInputsComponent, FormGroupStubDirective, MockComponent(PointStyleViewerComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: SymbolPointsFacade, useValue: symbolPointsFacade },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AnnotationStyleInputsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('initialize', () => {
    it('should have set the symbol points list', () => {
      createComponent();

      expect(component.allPointStyles).toEqual([
        { label: 'en.stylesFeature.style.circle', pointStyle: CIRCLE_STYLES.circle, symbolPointId: null },
        { label: 'en.stylesFeature.style.circleOutline', pointStyle: CIRCLE_STYLES.circleOutline, symbolPointId: null },
        { label: 'en.stylesFeature.style.cross', pointStyle: CIRCLE_STYLES.cross, symbolPointId: null },
        { label: 'en.stylesFeature.style.diagonalCross', pointStyle: CIRCLE_STYLES.crossDiagonal, symbolPointId: null },
        { label: 'en.stylesFeature.style.square', pointStyle: CIRCLE_STYLES.square, symbolPointId: null },
        { label: 'en.stylesFeature.style.squareOutline', pointStyle: CIRCLE_STYLES.squareOutline, symbolPointId: null },
        { label: 'en.stylesFeature.style.triangle', pointStyle: CIRCLE_STYLES.triangle, symbolPointId: null },
        {
          label: 'en.stylesFeature.style.triangleOutline',
          pointStyle: CIRCLE_STYLES.triangleOutline,
          symbolPointId: null,
        },
        ...mockSymbolPoints.map((sb) => ({
          label: sb.name,
          pointStyle: CIRCLE_STYLES.symbolPoint,
          symbolPointId: sb.id,
        })),
      ]);
    });
  });

  describe('ngOnInit', () => {
    it('should create a input style formGroup with empty values', () => {
      annotationsFacade.selectedAnnotationGroup$ = of(null as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of([]);

      createComponent();
      component.ngOnInit();

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.updateAnnotationStyleForm.controls.radius.value).toEqual(0);
      expect(component.updateAnnotationStyleForm.controls.pointText.value).toEqual('');
      expect(component.updateAnnotationStyleForm.controls.linePattern.value).toEqual(0);
      expect(component.updateAnnotationStyleForm.controls.strokeWidth.value).toEqual(0);
      expect(component.updateAnnotationStyleForm.controls.transparency.value).toEqual(0);
      expect(component.updateAnnotationStyleForm.controls.fontFamily.value).toEqual('');
      expect(component.updateAnnotationStyleForm.controls.fontSize.value).toEqual('');
      expect(component.updateAnnotationStyleForm.controls.fontWeight.value).toEqual('');
    });

    it('should populate the input style formGroup with the style of the selected annotation', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            fontFamily: 'font Family',
            fontSize: '12',
            fontWeight: 'font Weight',
            linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngOnInit();

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.updateAnnotationStyleForm.controls.radius.value).toEqual(5);
      expect(component.updateAnnotationStyleForm.controls.pointText.value).toEqual('Text');
      expect(component.updateAnnotationStyleForm.controls.linePattern.value).toEqual(1);
      expect(component.updateAnnotationStyleForm.controls.strokeWidth.value).toEqual(8);
      expect(component.updateAnnotationStyleForm.controls.transparency.value).toEqual(30);
      expect(component.updateAnnotationStyleForm.controls.fontFamily.value).toEqual('font Family');
      expect(component.updateAnnotationStyleForm.controls.fontSize.value).toEqual('12');
      expect(component.updateAnnotationStyleForm.controls.fontWeight.value).toEqual('font Weight');
    });

    it('should have set selectedPointStyle for selected annotation', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            circleStyle: CIRCLE_STYLES.crossDiagonal,
            linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngOnInit();

      expect(component.selectedPointStyle).toEqual({
        label: 'en.stylesFeature.style.diagonalCross',
        pointStyle: CIRCLE_STYLES.crossDiagonal,
        symbolPointId: null,
      });
    });

    it('should have set selectedPointStyle as symbol point for selected annotation', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            circleStyle: CIRCLE_STYLES.symbolPoint,
            symbolPointId: 'symbolPoint_Id2',
            linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
      symbolPointsFacade.selectedSymbolPoints$ = of([
        { id: 'symbolPoint_Id1', name: 'symbolPoint_name1' } as SymbolPoint,
        { id: 'symbolPoint_Id2', name: 'symbolPoint_name2' } as SymbolPoint,
        { id: 'symbolPoint_Id3', name: 'symbolPoint_name3' } as SymbolPoint,
      ]);

      createComponent();
      component.ngOnInit();

      expect(component.selectedPointStyle).toEqual({
        label: 'symbolPoint_name2',
        pointStyle: CIRCLE_STYLES.symbolPoint,
        symbolPointId: 'symbolPoint_Id2',
      });
    });

    it('should read properties from first segment of highLitherLine when are multiple segments', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'circle_1 Text',
            radius: 1,
            opacity: 0.1,
            strokeWidth: 1,
            fontFamily: 'circle_1 font Family',
            fontSize: '1',
            fontWeight: 'circle_1 font Weight',
            connectionIds: [{ attach: 'start', lineId: 'id_2' }],
            groupType: CANVAS_OBJECT_GROUP_TYPE.highlighterLine,
            type: CANVAS_OBJECT_TYPE.circle,
            linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
          },
          {
            id: 'id_2',
            pointText: 'line_1 Text',
            radius: 2,
            opacity: 0.2,
            strokeWidth: 2,
            fontFamily: 'line_1 font Family',
            fontSize: '2',
            fontWeight: 'line_1 font Weight',
            groupType: CANVAS_OBJECT_GROUP_TYPE.highlighterLine,
            type: CANVAS_OBJECT_TYPE.line,
            linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
          },
          {
            id: 'id_3',
            pointText: 'circle_2 Text',
            radius: 3,
            opacity: 0.3,
            strokeWidth: 3,
            fontFamily: 'circle_2 font Family',
            fontSize: '3',
            fontWeight: 'circle_2 font Weight',
            groupType: CANVAS_OBJECT_GROUP_TYPE.highlighterLine,
            type: CANVAS_OBJECT_TYPE.circle,
            linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1', 'id_3']);

      createComponent();
      component.ngOnInit();

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.updateAnnotationStyleForm.controls.radius.value).toEqual(2);
      expect(component.updateAnnotationStyleForm.controls.pointText.value).toEqual('line_1 Text');
      expect(component.updateAnnotationStyleForm.controls.linePattern.value).toEqual(1);
      expect(component.updateAnnotationStyleForm.controls.strokeWidth.value).toEqual(2);
      expect(component.updateAnnotationStyleForm.controls.transparency.value).toEqual(80);
      expect(component.updateAnnotationStyleForm.controls.fontFamily.value).toEqual('line_1 font Family');
      expect(component.updateAnnotationStyleForm.controls.fontSize.value).toEqual('2');
      expect(component.updateAnnotationStyleForm.controls.fontWeight.value).toEqual('line_1 font Weight');
    });
  });

  describe('ngAfterViewInit', () => {
    it('should call annotationsFacade.updateAnnotationProperties when radius value changes', fakeAsync(() => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'Text',
            radius: 5,
            opacity: 1,
            strokeWidth: 8,
            linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
            groupId: 'gid1',
          },
        ],
      } as AnnotationGroup);

      const selectedAnnotationIdsSubject = new BehaviorSubject<string[]>(['id_1']);
      annotationsFacade.selectedAnnotationIds$ = selectedAnnotationIdsSubject.asObservable();

      createComponent();
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        radius: 10,
      });

      selectedAnnotationIdsSubject.next(['other_id']);
      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        radius: 10,
        pointText: 'Text',
        linePattern: { name: 'Dashed', strokeDashArray: [10, 3] },
        strokeWidth: 8,
        baseStrokeDashArray: [10, 3],
        opacity: 1,
      });
    }));

    it('should call annotationsFacade.updateAnnotationProperties when pointText value changes', fakeAsync(() => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'Text',
            radius: 5,
            opacity: 1,
            strokeWidth: 8,
            linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
            groupId: 'gid1',
          },
        ],
      } as AnnotationGroup);
      const selectedAnnotationIdsSubject = new BehaviorSubject<string[]>(['id_1']);
      annotationsFacade.selectedAnnotationIds$ = selectedAnnotationIdsSubject.asObservable();

      createComponent();
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        pointText: 'Texty',
      });

      selectedAnnotationIdsSubject.next(['other_id']);
      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        radius: 5,
        pointText: 'Texty',
        linePattern: { name: 'Dashed', strokeDashArray: [10, 3] },
        strokeWidth: 8,
        baseStrokeDashArray: [10, 3],
        opacity: 1,
      });
    }));

    it('should call annotationsFacade.updateAnnotationProperties when linePattern value changes', fakeAsync(() => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'Text',
            radius: 5,
            opacity: 1,
            strokeWidth: 8,
            linePattern: { name: 'en.stylesFeature.style.Solid', strokeDashArray: null },
            groupId: 'gid1',
          },
        ],
      } as AnnotationGroup);
      const selectedAnnotationIdsSubject = new BehaviorSubject<string[]>(['id_1']);
      annotationsFacade.selectedAnnotationIds$ = selectedAnnotationIdsSubject.asObservable();

      createComponent();
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        linePattern: 1,
      });

      selectedAnnotationIdsSubject.next(['other_id']);
      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        radius: 5,
        pointText: 'Text',
        linePattern: { name: 'Dashed', strokeDashArray: [10, 3] },
        strokeWidth: 8,
        baseStrokeDashArray: [10, 3],
        opacity: 1,
      });
    }));

    it('should call annotationsFacade.updateAnnotationProperties when strokeWidth value changes', fakeAsync(() => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'Text',
            radius: 5,
            opacity: 1,
            strokeWidth: 8,
            linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
            groupId: 'gid1',
          },
        ],
      } as AnnotationGroup);
      const selectedAnnotationIdsSubject = new BehaviorSubject<string[]>(['id_1']);
      annotationsFacade.selectedAnnotationIds$ = selectedAnnotationIdsSubject.asObservable();

      createComponent();
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        strokeWidth: 15,
      });

      selectedAnnotationIdsSubject.next(['other_id']);
      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        radius: 5,
        pointText: 'Text',
        linePattern: { name: 'Dashed', strokeDashArray: [10, 3] },
        strokeWidth: 15,
        baseStrokeDashArray: [10, 3],
        opacity: 1,
      });
    }));

    it('should call annotationsFacade.updateAnnotationProperties when transparency value changes', fakeAsync(() => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'Text',
            radius: 5,
            opacity: 1,
            strokeWidth: 8,
            linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
            groupId: 'gid1',
          },
        ],
      } as AnnotationGroup);
      const selectedAnnotationIdsSubject = new BehaviorSubject<string[]>(['id_1']);
      annotationsFacade.selectedAnnotationIds$ = selectedAnnotationIdsSubject.asObservable();

      createComponent();
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        transparency: 80,
      });

      selectedAnnotationIdsSubject.next(['other_id']);
      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        radius: 5,
        pointText: 'Text',
        linePattern: { name: 'Dashed', strokeDashArray: [10, 3] },
        strokeWidth: 8,
        baseStrokeDashArray: [10, 3],
        opacity: 0.2,
      });
    }));

    it('should call annotationsFacade.updateAnnotationProperties when values are changed', fakeAsync(() => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'point Text',
            radius: 5,
            opacity: 1,
            strokeWidth: 8,
            fontFamily: 'font Family',
            fontSize: '12',
            fontWeight: 'font Weight',
            linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
            groupId: 'gid1',
          },
        ],
      } as AnnotationGroup);

      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        pointText: 'point Text',
        radius: 5,
        transparency: 80,
        strokeWidth: 8,
        fontFamily: 'font Family',
        fontSize: '12',
        fontWeight: 'font Weight',
      });

      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        radius: 5,
        pointText: 'point Text',
        linePattern: { name: 'Dashed', strokeDashArray: [10, 3] },
        strokeWidth: 8,
        baseStrokeDashArray: [10, 3],
        opacity: 0.2,
        fontFamily: 'font Family',
        fontSize: '12',
        fontWeight: 'font Weight',
      });
    }));
  });

  describe('canApplyPointSize$', () => {
    [true, false].forEach((expected) => {
      it(`should emit (${expected}) if groupType is connectedLine and type is ${
        expected ? '' : 'not'
      } circle`, (done) => {
        annotationsFacade.selectedAnnotationGroup$ = of({
          annotations: [
            {
              id: 'id_1',
              pointText: 'Text',
              radius: 5,
              opacity: 1,
              strokeWidth: 8,
              linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
              groupId: 'gid1',
              type: expected ? 'circle' : 'line',
            },
          ],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(GROUP_TYPE.connectedLine);

        createComponent();

        component.canApplyPointSize$.subscribe((allowed) => {
          expect(allowed).toEqual(expected);
          done();
        });
      });
    });
  });

  describe('canApplyPointLabel$', () => {
    [true, false].forEach((expected) => {
      it(`should emit (${expected}) if groupType is connectedLine and the type is ${
        expected ? '' : 'not'
      } circle: (${expected})`, (done) => {
        annotationsFacade.selectedAnnotationGroup$ = of({
          annotations: [
            {
              id: 'id_1',
              pointText: 'Text',
              radius: 5,
              opacity: 1,
              strokeWidth: 8,
              linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
              groupId: 'gid1',
              type: expected ? 'circle' : 'line',
            },
          ],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(expected ? GROUP_TYPE.connectedLine : GROUP_TYPE.arrow);

        createComponent();

        component.canApplyPointLabel$.subscribe((allowed) => {
          expect(allowed).toEqual(expected);
          done();
        });
      });
    });
  });

  describe('canApplyStrokeWidth$', () => {
    [true, false].forEach((expected) => {
      it(`should emit (${expected}) if annotation groupType is dimensionLine and the type is ${
        expected ? '' : 'not'
      } line)`, (done) => {
        annotationsFacade.selectedAnnotationGroup$ = of({
          annotations: [
            {
              id: 'id_1',
              pointText: 'Text',
              radius: 5,
              opacity: 1,
              strokeWidth: 8,
              linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
              groupId: 'gid1',
              type: expected ? 'line' : 'circle',
            },
          ],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(expected ? GROUP_TYPE.dimensionLine : 'unknown');

        createComponent();

        component.canApplyStrokeWidth$.subscribe((allowed) => {
          expect(allowed).toEqual(expected);
          done();
        });
      });
    });
  });

  describe('canApplyTransparency$', () => {
    [true, false].forEach((expected) => {
      it(`should emit (${expected}) if groupType is ${expected ? '' : 'not'} connectedPolygon)`, (done) => {
        annotationsFacade.selectedAnnotationGroup$ = of({
          annotations: [
            {
              id: 'id_1',
              pointText: 'Text',
              radius: 5,
              opacity: 1,
              strokeWidth: 8,
              linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
              groupId: 'gid1',
              type: 'line',
            },
          ],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(expected ? GROUP_TYPE.connectedPolygon : 'unknown');

        createComponent();

        component.canApplyTransparency$.subscribe((allowed) => {
          expect(allowed).toEqual(expected);
          done();
        });
      });
    });
  });

  describe('canApplyLinePattern$', () => {
    [true, false].forEach((expected) => {
      it(`should emit (${expected}) if groupType is ${expected ? '' : 'not'} connectedPolygon)`, (done) => {
        annotationsFacade.selectedAnnotationGroup$ = of({
          annotations: [
            {
              id: 'id_1',
              pointText: 'Text',
              radius: 5,
              opacity: 1,
              strokeWidth: 8,
              linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
              groupId: 'gid1',
              type: 'line',
            },
          ],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(expected ? GROUP_TYPE.rectangle : 'unknown');

        createComponent();

        component.canApplyLinePattern$.subscribe((allowed) => {
          expect(allowed).toEqual(expected);
          done();
        });
      });
    });
  });

  describe('canApplyFontFamily$', () => {
    [
      { groupType: GROUP_TYPE.stickyNote, expected: true },
      { groupType: 'other', expected: false },
    ].forEach((testCase) => {
      it(`canApplyFontFamily$ should be ${testCase.expected} for groupType='${testCase.groupType}'`, () => {
        annotationsFacade.annotationGroupType$ = hot('a', { a: testCase.groupType });

        createComponent();

        expect(component.canApplyFontFamily$).toBeObservable(hot('b', { b: testCase.expected }));
      });
    });
  });

  describe('canApplyFontSize$', () => {
    [
      { groupType: GROUP_TYPE.stickyNote, expected: true },
      { groupType: 'other', expected: false },
    ].forEach((testCase) => {
      it(`canApplyFontSize$ should be ${testCase.expected} for groupType='${testCase.groupType}'`, () => {
        annotationsFacade.annotationGroupType$ = hot('a', { a: testCase.groupType });

        createComponent();

        expect(component.canApplyFontSize$).toBeObservable(hot('b', { b: testCase.expected }));
      });
    });
  });

  describe('canApplyFontWeight$', () => {
    [
      { groupType: GROUP_TYPE.stickyNote, expected: true },
      { groupType: 'other', expected: false },
    ].forEach((testCase) => {
      it(`canApplyFontWeight$ should be ${testCase.expected} for groupType='${testCase.groupType}'`, () => {
        annotationsFacade.annotationGroupType$ = hot('a', { a: testCase.groupType });

        createComponent();

        expect(component.canApplyFontWeight$).toBeObservable(hot('b', { b: testCase.expected }));
      });
    });
  });

  describe('getWidthLabel$', () => {
    [
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.areaAnnotation, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.connectedPolygon, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.rectangle, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.connectedLine, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.arrow, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.dimensionLine, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.circle, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.pointGroup, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.calibrationLine, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.polygonCircle, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.highlighter, expected: 'en.stylesFeature.style.highlighterWidth' },
      { groupType: GROUP_TYPE.highlighterLine, expected: 'en.stylesFeature.style.highlighterWidth' },
      { groupType: GROUP_TYPE.linkedView, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.searchBox, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.stickyNote, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.legend, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.searchResults, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.polygonWorkspaceCircle, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.secondarySearchAreaRectangle, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.drawReviewResult, expected: 'en.stylesFeature.style.strokeWidth' },
    ].forEach((testCase) => {
      it(`getWidthLabel$ should be '${testCase.expected}' for groupType='${testCase.groupType}'`, () => {
        annotationsFacade.annotationGroupType$ = hot('a', { a: testCase.groupType });

        createComponent();

        expect(component.getWidthLabel$).toBeObservable(hot('b', { b: testCase.expected }));
      });
    });
  });

  describe('getStrokeWidthRequiredMessage$', () => {
    [
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.areaAnnotation, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.connectedPolygon, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.rectangle, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.connectedLine, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.arrow, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.dimensionLine, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.circle, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.pointGroup, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.calibrationLine, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.polygonCircle, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.highlighter, expected: 'en.stylesFeature.style.highlighterWidthRequired' },
      { groupType: GROUP_TYPE.highlighterLine, expected: 'en.stylesFeature.style.highlighterWidthRequired' },
      { groupType: GROUP_TYPE.linkedView, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.searchBox, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.stickyNote, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.legend, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.searchResults, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.polygonWorkspaceCircle, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.secondarySearchAreaRectangle, expected: 'en.stylesFeature.style.strokeWidthRequired' },
      { groupType: GROUP_TYPE.drawReviewResult, expected: 'en.stylesFeature.style.strokeWidthRequired' },
    ].forEach((testCase) => {
      it(`getStrokeWidthRequiredMessage$ should be '${testCase.expected}' for groupType='${testCase.groupType}'`, () => {
        annotationsFacade.annotationGroupType$ = hot('a', { a: testCase.groupType });

        createComponent();

        expect(component.getStrokeWidthRequiredMessage$).toBeObservable(hot('b', { b: testCase.expected }));
      });
    });
  });

  describe('getStrokeWidthValidationMessage$', () => {
    [
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.areaAnnotation, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.connectedPolygon, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.rectangle, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.connectedLine, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.arrow, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.dimensionLine, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.circle, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.pointGroup, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.calibrationLine, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.polygonCircle, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.highlighter, expected: 'en.stylesFeature.style.highlighterValidation' },
      { groupType: GROUP_TYPE.highlighterLine, expected: 'en.stylesFeature.style.highlighterValidation' },
      { groupType: GROUP_TYPE.linkedView, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.searchBox, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.stickyNote, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.legend, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.searchResults, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.polygonWorkspaceCircle, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.secondarySearchAreaRectangle, expected: 'en.stylesFeature.style.strokeWidthValidation' },
      { groupType: GROUP_TYPE.drawReviewResult, expected: 'en.stylesFeature.style.strokeWidthValidation' },
    ].forEach((testCase) => {
      it(`getStrokeWidthValidationMessage$ should be '${testCase.expected}' for groupType='${testCase.groupType}'`, () => {
        annotationsFacade.annotationGroupType$ = hot('a', { a: testCase.groupType });

        createComponent();

        expect(component.getStrokeWidthValidationMessage$).toBeObservable(hot('b', { b: testCase.expected }));
      });
    });
  });

  describe('onPointStyleChanged()', () => {
    it('should not call annotationFacade.updateProperties if point style is not changed', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            circleStyle: CIRCLE_STYLES.symbolPoint,
            symbolPointId: 'symbolPoint_Id2',
            linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
      symbolPointsFacade.selectedSymbolPoints$ = of([
        { id: 'symbolPoint_Id1', name: 'symbolPoint_name1' } as SymbolPoint,
        { id: 'symbolPoint_Id2', name: 'symbolPoint_name2' } as SymbolPoint,
        { id: 'symbolPoint_Id3', name: 'symbolPoint_name3' } as SymbolPoint,
      ]);

      createComponent();
      component.ngOnInit();

      component.onPointStyleChanged({ value: component.selectedPointStyle });

      expect(annotationsFacade.updateAnnotationProperties).not.toHaveBeenCalled();
    });

    it('should call annotationsFacade.updateAnnotationProperties when pointStyle value changed', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            groupId: 'group_Id1',
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            circleStyle: CIRCLE_STYLES.symbolPoint,
            linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngOnInit();

      component.onPointStyleChanged({
        value: { label: 'symbolPoint_Name', pointStyle: CIRCLE_STYLES.symbolPoint, symbolPointId: 'symbolPoint_Id' },
      });

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'group_Id1',
        selectedAnnotationIds: ['id_1'],
        circleStyle: CIRCLE_STYLES.symbolPoint,
        symbolPointId: 'symbolPoint_Id',
      });
    });
  });
});
