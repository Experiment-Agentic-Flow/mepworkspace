import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PointStyleViewerComponent } from '@hcworkspace/shared/canvas-framework/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  LineHighlighterAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  SharedEstimatingSymbolPointsFeatureModule,
  SymbolPointSelectorComponent,
} from '@hcworkspace/shared/estimating/symbol-points/feature';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { hot } from 'jasmine-marbles';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import { AnnotationColorComponent } from '../annotation-color/annotation-color.component';
import { AnnotationStyleInputsComponent } from './annotation-style-inputs.component';

@Directive({ selector: '[formGroup]' })
class FormGroupStubDirective {
  @Input() formGroup;
}

describe('AnnotationStyleInputsComponent', () => {
  let component: AnnotationStyleInputsComponent;
  let fixture: ComponentFixture<AnnotationStyleInputsComponent>;
  let annotationsFacade: AnnotationsFacade;

  beforeEach(async () => {
    component = undefined;
    annotationsFacade = MockService(AnnotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = EMPTY;
    annotationsFacade.selectedAnnotationIds$ = EMPTY;
    annotationsFacade.annotationGroupType$ = EMPTY;

    jest
      .spyOn(window, 'getComputedStyle')
      .mockReturnValue({ paddingLeft: '8px', fontSize: '16px', fontFamily: 'Arial' } as CSSStyleDeclaration);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        DevextremeTestDoublesModule,
        MockModule(SharedEstimatingSymbolPointsFeatureModule),
        ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),
      ],
      declarations: [
        AnnotationStyleInputsComponent,
        FormGroupStubDirective,
        MockComponent(PointStyleViewerComponent),
        MockComponent(SymbolPointSelectorComponent),
        MockComponent(AnnotationColorComponent),
      ],
      providers: [{ provide: AnnotationsFacade, useValue: annotationsFacade }],
    }).compileComponents();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.clearAllMocks();

    jest.useRealTimers();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AnnotationStyleInputsComponent);
    component = fixture.componentInstance;
    component.angleInputCtrl = { nativeElement: { value: '123.45' } } as any;
    // set the point text control because it is not rendered when we have the directive *ngIf="canApplyPointLabel$
    // ViewChild is not initialized when we have the directive *ngIf
    component.pointTextInputCtrl = { nativeElement: { value: 'point-text' } } as any;

    fixture.detectChanges();
    // set again the point text control because the pointText control is not rendered after detectChanges
    component.pointTextInputCtrl = { nativeElement: { value: 'point-text' } } as any;

    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should create a input style formGroup with empty values', () => {
      annotationsFacade.selectedAnnotationGroup$ = of(null as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of([]);

      createComponent();

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(Object.keys(component.updateAnnotationStyleForm.controls).length).toEqual(9);
      expect(component.updateAnnotationStyleForm.controls.angle.value).toEqual(0);
      expect(component.updateAnnotationStyleForm.controls.radius.value).toEqual(0);
      expect(component.updateAnnotationStyleForm.controls.pointText.value).toEqual('');
      expect(component.updateAnnotationStyleForm.controls.linePattern.value).toEqual(0);
      expect(component.updateAnnotationStyleForm.controls.strokeWidth.value).toEqual(0);
      expect(component.updateAnnotationStyleForm.controls.transparency.value).toEqual(0);
      expect(component.updateAnnotationStyleForm.controls.fontFamily.value).toEqual('');
      expect(component.updateAnnotationStyleForm.controls.fontSize.value).toEqual('');
      expect(component.updateAnnotationStyleForm.controls.fontWeight.value).toEqual('');
    });

    it('should populate the input style formGroup with the style of the selected circle annotation', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngOnInit();

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.updateAnnotationStyleForm.controls.radius.value).toEqual(5);
      expect(component.updateAnnotationStyleForm.controls.pointText.value).toEqual('Text');
      expect(component.updateAnnotationStyleForm.controls.strokeWidth.value).toEqual(8);
      expect(component.updateAnnotationStyleForm.controls.transparency.value).toEqual(30);
      expect(component.updateAnnotationStyleForm.controls.angle.value).toEqual(123.45);
    });

    it('should populate the input style formGroup with the style of the selected line annotation', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.lengthTakeoff,
            opacity: 0.7,
            strokeWidth: 8,
            baseStrokeDashArray: [10, 3],
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngOnInit();

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.updateAnnotationStyleForm.controls.linePattern.value).toEqual(1);
      expect(component.updateAnnotationStyleForm.controls.strokeWidth.value).toEqual(8);
      expect(component.updateAnnotationStyleForm.controls.transparency.value).toEqual(30);
    });

    it('should populate the input style formGroup with the style of the selected note annotation', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            type: AnnotationType.note,
            groupType: AnnotationGroupType.note,
            opacity: 0.7,
            strokeWidth: 8,
            fontFamily: 'font Family',
            fontSize: '12',
            fontWeight: 'font Weight',
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngOnInit();

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.updateAnnotationStyleForm.controls.transparency.value).toEqual(30);
      expect(component.updateAnnotationStyleForm.controls.fontFamily.value).toEqual('font Family');
      expect(component.updateAnnotationStyleForm.controls.fontSize.value).toEqual('12');
      expect(component.updateAnnotationStyleForm.controls.fontWeight.value).toEqual('font Weight');
    });

    it('should read properties from first segment of line highlighter when are multiple segments', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            radius: 1,
            opacity: 0.1,
            strokeWidth: 1,
            connectionIds: [{ attach: 'start', lineId: 'id_2' }],
            groupType: AnnotationGroupType.lineHighlighter,
            type: AnnotationType.circle,
          },
          {
            id: 'id_2',
            opacity: 0.2,
            strokeWidth: 2,
            fontFamily: 'line_1 font Family',
            groupType: AnnotationGroupType.lineHighlighter,
            type: AnnotationType.line,
          },
          {
            id: 'id_3',
            radius: 3,
            opacity: 0.3,
            strokeWidth: 3,
            groupType: AnnotationGroupType.lineHighlighter,
            type: AnnotationType.circle,
          },
        ],
      } as AnnotationGroup<LineHighlighterAnnotation>);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1', 'id_3']);

      createComponent();
      component.ngOnInit();

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.updateAnnotationStyleForm.controls.strokeWidth.value).toEqual(2);
      expect(component.updateAnnotationStyleForm.controls.transparency.value).toEqual(80);
    });

    it('should reset the form when change the selected annotation', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'Text',
            radius: 5,
            opacity: 1,
            strokeWidth: 8,
            groupId: 'gid1',
            type: AnnotationType.circle,
          },
        ],
      } as AnnotationGroup);

      const selectedAnnotationIdsSubject = new Subject<string[]>();
      annotationsFacade.selectedAnnotationIds$ = selectedAnnotationIdsSubject.asObservable();

      createComponent();

      component.ngOnInit();

      jest.spyOn(component.updateAnnotationStyleForm, 'reset').mockImplementation();

      selectedAnnotationIdsSubject.next(['id_1']);

      expect(component.updateAnnotationStyleForm.reset).toHaveBeenCalledWith({}, { emitEvent: false });
    });

    it('should populate the angle input with the angle of the selected circle annotation', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngOnInit();

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.updateAnnotationStyleForm.controls.angle.value).toEqual(123.45);
    });

    it('should populate the pointText input with the pointText of the selected circle annotation when is selected only one annotation', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngOnInit();

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.updateAnnotationStyleForm.controls.pointText.value).toEqual('Text');
    });

    it('should set placeholder for angle input when are selected multiple annotations with different angles', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.45,
          },
          {
            id: 'id_2',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.46,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1', 'id_2']);

      createComponent();
      component.ngOnInit();

      expect(component.angleInputCtrl.nativeElement.placeholder).toEqual(
        'sharedAnnotations.annotationDetails.multipleValues'
      );

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.updateAnnotationStyleForm.controls.angle.value).toEqual(null);
    });

    it('should set placeholder for the point text input when are selected multiple annotations with different point text values', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text 1',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.45,
          },
          {
            id: 'id_2',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text 2',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.46,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1', 'id_2']);

      createComponent();
      component.ngOnInit();

      expect(component.pointTextInputCtrl.nativeElement.placeholder).toEqual(
        'sharedAnnotations.annotationDetails.multipleValues'
      );

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.updateAnnotationStyleForm.controls.pointText.value).toEqual(null);
    });

    it('should calculate position of degree symbol for angle input', () => {
      jest.useFakeTimers();

      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();

      jest.runAllTimers();

      expect(component.degreeSymbolStyle.hidden).toEqual(false);
      expect(component.degreeSymbolStyle.left).toEqual('9px');

      jest.useRealTimers();
    });

    it('should show degree symbol for angle input when are selected multiple annotations with the same angle', () => {
      jest.useFakeTimers();
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.45,
          },
          {
            id: 'id_2',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1', 'id_2']);

      createComponent();

      jest.runAllTimers();

      expect(component.degreeSymbolStyle.hidden).toEqual(false);
      expect(component.degreeSymbolStyle.left).toEqual('9px');

      jest.useRealTimers();
    });

    it('should hide degree symbol for angle input when are selected multiple annotations with different angles', () => {
      jest.useFakeTimers();
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.45,
          },
          {
            id: 'id_2',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.46,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1', 'id_2']);

      createComponent();

      jest.runAllTimers();

      expect(component.degreeSymbolStyle.hidden).toEqual(true);

      jest.useRealTimers();
    });

    [null, undefined, NaN, Infinity, -Infinity, -0, -0.0].forEach((angle) => {
      it(`should hide degree symbol for angle input when are selected multiple annotations with angle ${angle}`, () => {
        jest.useFakeTimers();
        annotationsFacade.selectedAnnotationGroup$ = of({
          annotations: [
            {
              id: 'id_1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.manualCountTakeoff,
              pointText: 'Text',
              radius: 5,
              opacity: 0.7,
              strokeWidth: 8,
              angle: 123.45,
            },
            {
              id: 'id_2',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.manualCountTakeoff,
              pointText: 'Text',
              radius: 5,
              opacity: 0.7,
              strokeWidth: 8,
              angle,
            },
          ],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationIds$ = of(['id_1', 'id_2']);

        createComponent();

        jest.runAllTimers();

        expect(component.degreeSymbolStyle.hidden).toEqual(true);

        jest.useRealTimers();
      });
    });

    it('should used default values for fontSize=16px, fontFamily=Arial properties when are not defined on angle input control ', () => {
      jest.useFakeTimers();
      (window.getComputedStyle as jest.Mock).mockReturnValue({ paddingLeft: '8px' } as CSSStyleDeclaration);

      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();

      jest.runAllTimers();

      expect(component.degreeSymbolStyle.hidden).toEqual(false);
      expect(component.degreeSymbolStyle.left).toEqual('9px');

      jest.useRealTimers();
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
            groupId: 'gid1',
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);

      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      jest.spyOn(annotationsFacade, 'updateAnnotationProperties');
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        radius: 10,
      });

      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        radius: 10,
        pointText: 'Text',
        linePattern: { name: 'Solid', strokeDashArray: null, label: 'style.solid', linePatternType: 0 },
        strokeWidth: 8,
        opacity: 1,
        angle: 123.45,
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
            groupId: 'gid1',
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      jest.spyOn(annotationsFacade, 'updateAnnotationProperties');
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        pointText: 'Texty',
      });

      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        radius: 5,
        pointText: 'Texty',
        linePattern: { name: 'Solid', strokeDashArray: null, label: 'style.solid', linePatternType: 0 },
        strokeWidth: 8,
        opacity: 1,
        angle: 123.45,
      });
    }));

    it('should call annotationsFacade.updateAnnotationProperties when linePattern value changes', fakeAsync(() => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            opacity: 1,
            strokeWidth: 8,
            baseStrokeDashArray: null,
            groupId: 'gid1',
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      jest.spyOn(annotationsFacade, 'updateAnnotationProperties');
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        linePattern: 1,
      });

      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        linePattern: { name: 'Dashed', strokeDashArray: [10, 3], label: 'style.dashed', linePatternType: 1 },
        strokeWidth: 8,
        baseStrokeDashArray: [10, 3],
        opacity: 1,
        angle: 123.45,
      });
    }));

    it('should call annotationsFacade.updateAnnotationProperties when strokeWidth value changes', fakeAsync(() => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            opacity: 1,
            strokeWidth: 8,
            baseStrokeDashArray: [10, 3],
            groupId: 'gid1',
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      jest.spyOn(annotationsFacade, 'updateAnnotationProperties');
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        strokeWidth: 15,
      });

      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        linePattern: { name: 'Dashed', strokeDashArray: [10, 3], label: 'style.dashed', linePatternType: 1 },
        strokeWidth: 15,
        baseStrokeDashArray: [10, 3],
        opacity: 1,
        angle: 123.45,
      });
    }));

    it('should call annotationsFacade.updateAnnotationProperties when transparency value changes', fakeAsync(() => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            opacity: 1,
            strokeWidth: 8,
            baseStrokeDashArray: [10, 3],
            groupId: 'gid1',
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      jest.spyOn(annotationsFacade, 'updateAnnotationProperties');
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        transparency: 80,
      });

      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        linePattern: { name: 'Dashed', strokeDashArray: [10, 3], label: 'style.dashed', linePatternType: 1 },
        strokeWidth: 8,
        baseStrokeDashArray: [10, 3],
        opacity: 0.2,
        angle: 123.45,
      });
    }));

    it('should call annotationsFacade.updateAnnotationProperties when values are changed', fakeAsync(() => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            opacity: 1,
            strokeWidth: 8,
            fontFamily: 'font Family',
            fontSize: '12',
            fontWeight: 'font Weight',
            groupId: 'gid1',
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);

      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      jest.spyOn(annotationsFacade, 'updateAnnotationProperties');
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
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
        linePattern: { name: 'Solid', strokeDashArray: null, label: 'style.solid', linePatternType: 0 },
        strokeWidth: 8,
        opacity: 0.2,
        fontFamily: 'font Family',
        fontSize: '12',
        fontWeight: 'font Weight',
        angle: 123.45,
      });
    }));
  });

  describe('canApplyPointAngle$', () => {
    [
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.autoCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.areaTakeoff, expected: false },
    ].forEach((testCase) => {
      it(`should emit (${testCase.expected}) if groupType is ${testCase.groupType}`, (done) => {
        annotationsFacade.selectedAnnotationGroup$ = of({
          annotations: [
            {
              id: 'id_1',
              pointText: 'Text',
              radius: 5,
              opacity: 1,
              strokeWidth: 8,
              groupId: 'gid1',
            },
          ],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(testCase.groupType);

        createComponent();

        component.canApplyPointAngle$.subscribe((allowed) => {
          expect(allowed).toEqual(testCase.expected);
          done();
        });
      });
    });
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
              groupId: 'gid1',
              type: expected ? 'circle' : 'line',
            },
          ],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(AnnotationGroupType.lengthTakeoff);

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
              groupId: 'gid1',
              type: expected ? 'circle' : 'line',
            },
          ],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(
          expected ? AnnotationGroupType.lengthTakeoff : AnnotationGroupType.arrow
        );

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
              groupId: 'gid1',
              type: expected ? 'line' : 'circle',
            },
          ],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(
          expected ? AnnotationGroupType.dimension : ('unknown' as AnnotationGroupType)
        );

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
              opacity: 1,
              strokeWidth: 8,
              baseStrokeDashArray: [10, 3],
              groupId: 'gid1',
              type: 'line',
            },
          ],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(
          expected ? AnnotationGroupType.polygon : ('unknown' as AnnotationGroupType)
        );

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
              // pointText: 'Text',
              // radius: 5,
              opacity: 1,
              strokeWidth: 8,
              baseStrokeDashArray: [10, 3],
              groupId: 'gid1',
              type: 'line',
            },
          ],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(
          expected ? AnnotationGroupType.rectangle : ('unknown' as AnnotationGroupType)
        );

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
      { groupType: AnnotationGroupType.note, expected: true },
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
      { groupType: AnnotationGroupType.note, expected: true },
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
      { groupType: AnnotationGroupType.note, expected: true },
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
      { groupType: AnnotationGroupType.rectangularWorkspace, expected: 'stylesFeature.style.strokeWidth' },
      { groupType: AnnotationGroupType.polygonWorkspace, expected: 'stylesFeature.style.strokeWidth' },
      { groupType: AnnotationGroupType.areaTakeoff, expected: 'stylesFeature.style.strokeWidth' },
      { groupType: AnnotationGroupType.polygon, expected: 'stylesFeature.style.strokeWidth' },
      { groupType: AnnotationGroupType.rectangle, expected: 'stylesFeature.style.strokeWidth' },
      { groupType: AnnotationGroupType.lengthTakeoff, expected: 'stylesFeature.style.strokeWidth' },
      { groupType: AnnotationGroupType.arrow, expected: 'stylesFeature.style.strokeWidth' },
      { groupType: AnnotationGroupType.dimension, expected: 'stylesFeature.style.strokeWidth' },
      { groupType: AnnotationGroupType.circle, expected: 'stylesFeature.style.strokeWidth' },
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: 'stylesFeature.style.strokeWidth' },
      { groupType: AnnotationGroupType.freehandHighlighter, expected: 'stylesFeature.style.highlighterWidth' },
      { groupType: AnnotationGroupType.lineHighlighter, expected: 'stylesFeature.style.highlighterWidth' },
      { groupType: AnnotationGroupType.linkedView, expected: 'stylesFeature.style.strokeWidth' },
      { groupType: AnnotationGroupType.note, expected: 'stylesFeature.style.strokeWidth' },
      { groupType: AnnotationGroupType.autoCountTakeoff, expected: 'stylesFeature.style.strokeWidth' },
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
      { groupType: AnnotationGroupType.rectangle, expected: 'stylesFeature.style.strokeWidthRequired' },
      { groupType: AnnotationGroupType.polygonWorkspace, expected: 'stylesFeature.style.strokeWidthRequired' },
      { groupType: AnnotationGroupType.areaTakeoff, expected: 'stylesFeature.style.strokeWidthRequired' },
      { groupType: AnnotationGroupType.polygon, expected: 'stylesFeature.style.strokeWidthRequired' },
      { groupType: AnnotationGroupType.rectangle, expected: 'stylesFeature.style.strokeWidthRequired' },
      { groupType: AnnotationGroupType.lengthTakeoff, expected: 'stylesFeature.style.strokeWidthRequired' },
      { groupType: AnnotationGroupType.arrow, expected: 'stylesFeature.style.strokeWidthRequired' },
      { groupType: AnnotationGroupType.dimension, expected: 'stylesFeature.style.strokeWidthRequired' },
      { groupType: AnnotationGroupType.circle, expected: 'stylesFeature.style.strokeWidthRequired' },
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: 'stylesFeature.style.strokeWidthRequired' },
      {
        groupType: AnnotationGroupType.freehandHighlighter,
        expected: 'stylesFeature.style.highlighterWidthRequired',
      },
      { groupType: AnnotationGroupType.lineHighlighter, expected: 'stylesFeature.style.highlighterWidthRequired' },
      { groupType: AnnotationGroupType.linkedView, expected: 'stylesFeature.style.strokeWidthRequired' },
      { groupType: AnnotationGroupType.note, expected: 'stylesFeature.style.strokeWidthRequired' },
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
      { groupType: AnnotationGroupType.rectangularWorkspace, expected: 'stylesFeature.style.strokeWidthValidation' },
      { groupType: AnnotationGroupType.polygonWorkspace, expected: 'stylesFeature.style.strokeWidthValidation' },
      { groupType: AnnotationGroupType.areaTakeoff, expected: 'stylesFeature.style.strokeWidthValidation' },
      { groupType: AnnotationGroupType.polygon, expected: 'stylesFeature.style.strokeWidthValidation' },
      { groupType: AnnotationGroupType.rectangle, expected: 'stylesFeature.style.strokeWidthValidation' },
      { groupType: AnnotationGroupType.lengthTakeoff, expected: 'stylesFeature.style.strokeWidthValidation' },
      { groupType: AnnotationGroupType.arrow, expected: 'stylesFeature.style.strokeWidthValidation' },
      { groupType: AnnotationGroupType.dimension, expected: 'stylesFeature.style.strokeWidthValidation' },
      { groupType: AnnotationGroupType.circle, expected: 'stylesFeature.style.strokeWidthValidation' },
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: 'stylesFeature.style.strokeWidthValidation' },
      { groupType: AnnotationGroupType.freehandHighlighter, expected: 'stylesFeature.style.highlighterValidation' },
      { groupType: AnnotationGroupType.lineHighlighter, expected: 'stylesFeature.style.highlighterValidation' },
      { groupType: AnnotationGroupType.linkedView, expected: 'stylesFeature.style.strokeWidthValidation' },
      { groupType: AnnotationGroupType.note, expected: 'stylesFeature.style.strokeWidthValidation' },
      { groupType: AnnotationGroupType.autoCountTakeoff, expected: 'stylesFeature.style.strokeWidthValidation' },
    ].forEach((testCase) => {
      it(`getStrokeWidthValidationMessage$ should be '${testCase.expected}' for groupType='${testCase.groupType}'`, () => {
        annotationsFacade.annotationGroupType$ = hot('a', { a: testCase.groupType });

        createComponent();

        expect(component.getStrokeWidthValidationMessage$).toBeObservable(hot('b', { b: testCase.expected }));
      });
    });
  });

  describe('onPointStyleChanged', () => {
    it('should call annotationsFacade.updateAnnotationProperties when point style changes', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'Text',
            radius: 5,
            opacity: 1,
            strokeWidth: 8,
            groupId: 'gid1',
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      jest.spyOn(annotationsFacade, 'updateAnnotationProperties');
      component.ngOnInit();

      component.onPointStyleChanged({ circleStyle: 'circle_style', symbolPointId: 'symbol_point_id' });

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        circleStyle: 'circle_style',
        symbolPointId: 'symbol_point_id',
      });
    });
  });

  describe('onAngleInputChange', () => {
    it('should calculate position of degree symbol for angle input', () => {
      jest.useFakeTimers();

      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent().onAngleInputChange({ target: { value: '123.45' } as any } as Event);

      jest.runAllTimers();

      expect(component.degreeSymbolStyle.hidden).toEqual(false);
      expect(component.degreeSymbolStyle.left).toEqual('9px');

      jest.useRealTimers();
    });

    it('should hide degree symbol when angle input is empty', () => {
      jest.useFakeTimers();

      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: 'Text',
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent().onAngleInputChange({ target: { value: '' } as any } as Event);

      jest.runAllTimers();

      expect(component.degreeSymbolStyle.hidden).toEqual(true);

      jest.useRealTimers();
    });
  });
});
