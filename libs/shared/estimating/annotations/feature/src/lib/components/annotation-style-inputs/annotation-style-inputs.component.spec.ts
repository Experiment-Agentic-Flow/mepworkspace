import { Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PointStyleViewerComponent } from '@hcworkspace/shared/canvas-framework/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  CircleStyle,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationUpdateHelper, SelectedAnnotationsHelper } from '@hcworkspace/shared/estimating/annotations/util';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SymbolPointSelectorComponent } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { hot } from 'jasmine-marbles';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import { AnnotationColorComponent } from '../annotation-color/annotation-color.component';
import { AnnotationStyleInputsComponent } from './annotation-style-inputs.component';

@Directive({
  selector: '[formGroup]',
  standalone: false,
})
class FormGroupStubDirective {
  @Input() formGroup;
}

describe('AnnotationStyleInputsComponent', () => {
  let component: AnnotationStyleInputsComponent;
  let fixture: ComponentFixture<AnnotationStyleInputsComponent>;
  let annotationsFacade: AnnotationsFacade;
  let selectedAnnotationsHelper: SelectedAnnotationsHelper;

  beforeEach(async () => {
    component = undefined;
    annotationsFacade = MockService(AnnotationsFacade, {
      selectedAnnotationGroup$: EMPTY,
      selectedAnnotationIds$: EMPTY,
      annotationGroupType$: EMPTY,
      scheduleAnnotationGroupUpdate: jest.fn(),
      updateHelper: MockService(AnnotationUpdateHelper, {
        updateGroup_setProperties: jest.fn(),
      }),
    });

    selectedAnnotationsHelper = MockService(SelectedAnnotationsHelper);
    jest.spyOn(selectedAnnotationsHelper, 'getSelectedAnnotations').mockImplementation((annotationsGroup, ids) => {
      return {
        selectedAnnotations: annotationsGroup?.annotations.filter((a) => ids?.includes(a.id)),
        selectedAnnotationIds: ids,
      };
    });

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
        ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),
      ],
      declarations: [
        AnnotationStyleInputsComponent,
        FormGroupStubDirective,
        MockComponent(SymbolPointSelectorComponent),
        MockComponent(PointStyleViewerComponent),
        MockComponent(AnnotationColorComponent),
      ],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: SelectedAnnotationsHelper, useValue: selectedAnnotationsHelper },
        provideZoneChangeDetection(),
      ],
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
    fixture.detectChanges();

    component.angleInputCtrl = { nativeElement: { value: '123.45' } } as any;

    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngAfterViewInit', () => {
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

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.updateAnnotationStyleForm.controls.transparency.value).toEqual(30);
      expect(component.updateAnnotationStyleForm.controls.fontFamily.value).toEqual('font Family');
      expect(component.updateAnnotationStyleForm.controls.fontSize.value).toEqual('12');
      expect(component.updateAnnotationStyleForm.controls.fontWeight.value).toEqual('font Weight');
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
            groupType: AnnotationGroupType.manualCountTakeoff,
          },
        ],
      } as AnnotationGroup);

      const selectedAnnotationIdsSubject = new Subject<string[]>();
      annotationsFacade.selectedAnnotationIds$ = selectedAnnotationIdsSubject.asObservable();

      createComponent();

      jest.spyOn(component.updateAnnotationStyleForm, 'reset').mockImplementation();

      selectedAnnotationIdsSubject.next(['id_1']);

      expect(component.updateAnnotationStyleForm.reset).toHaveBeenCalledWith(
        {
          angle: undefined,
          fontFamily: null,
          fontSize: null,
          fontWeight: null,
          linePattern: 0,
          pointText: 'Text',
          radius: 5,
          strokeWidth: 8,
          transparency: 0,
        },
        { emitEvent: false }
      );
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

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.updateAnnotationStyleForm.controls.pointText.value).toEqual('Text');
    });

    it('should not throw when pointText is undefined on the selected circle annotation', async () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.manualCountTakeoff,
            pointText: undefined,
            radius: 5,
            opacity: 0.7,
            strokeWidth: 8,
            angle: 123.45,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();

      expect(component.updateAnnotationStyleForm.controls.radius.value).toEqual(5);
      expect(component.updateAnnotationStyleForm.controls.pointText.value).toEqual(null);
      expect(component.updateAnnotationStyleForm.controls.transparency.value).toEqual(30);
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

    [null, undefined, NaN, Infinity, -Infinity, 0].forEach((angle) => {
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

    it('should call annotationsFacade.scheduleAnnotationGroupUpdate when radius value changes', fakeAsync(() => {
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

      component.updateAnnotationStyleForm.controls.radius.markAsDirty();
      component.updateAnnotationStyleForm.patchValue({
        radius: 10,
      });

      tick(1001);

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith('gid1', expect.any(Function));
      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const group = { id: 'group-to-update' } as AnnotationGroup;
      updateFn(group);
      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(group, {
        selectedAnnotationIds: ['id_1'],
        radius: 10,
      });
    }));

    it('should call annotationsFacade.scheduleAnnotationGroupUpdate when pointText value changes', fakeAsync(() => {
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

      component.updateAnnotationStyleForm.controls.pointText.markAsDirty();
      component.updateAnnotationStyleForm.patchValue({
        pointText: 'Texty',
      });

      tick(1001);

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith('gid1', expect.any(Function));
      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const group = { id: 'group-to-update' } as AnnotationGroup;
      updateFn(group);
      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(group, {
        selectedAnnotationIds: ['id_1'],
        pointText: 'Texty',
      });
    }));

    it('should call annotationsFacade.scheduleAnnotationGroupUpdate when linePattern value changes', fakeAsync(() => {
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

      component.updateAnnotationStyleForm.controls.linePattern.markAsDirty();
      component.updateAnnotationStyleForm.patchValue({
        linePattern: 1,
      });

      tick(1001);

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith('gid1', expect.any(Function));
      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const group = { id: 'group-to-update' } as AnnotationGroup;
      updateFn(group);
      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(group, {
        selectedAnnotationIds: ['id_1'],
        linePattern: 1,
        baseStrokeDashArray: [10, 3],
      });
    }));

    it('should call annotationsFacade.scheduleAnnotationGroupUpdate when strokeWidth value changes', fakeAsync(() => {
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

      component.updateAnnotationStyleForm.controls.strokeWidth.markAsDirty();
      component.updateAnnotationStyleForm.patchValue({
        strokeWidth: 15,
      });

      tick(1001);

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith('gid1', expect.any(Function));
      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const group = { id: 'group-to-update' } as AnnotationGroup;
      updateFn(group);
      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(group, {
        selectedAnnotationIds: ['id_1'],
        strokeWidth: 15,
      });
    }));

    it('should call annotationsFacade.scheduleAnnotationGroupUpdate when transparency value changes', fakeAsync(() => {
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

      component.updateAnnotationStyleForm.controls.transparency.markAsDirty();
      component.updateAnnotationStyleForm.patchValue({
        transparency: 80,
      });

      tick(1001);

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith('gid1', expect.any(Function));
      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const group = { id: 'group-to-update' } as AnnotationGroup;
      updateFn(group);
      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(group, {
        selectedAnnotationIds: ['id_1'],
        opacity: 0.2,
      });
    }));

    it('should call annotationsFacade.scheduleAnnotationGroupUpdate when values are changed', fakeAsync(() => {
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
            angle: 12.3,
          },
        ],
      } as AnnotationGroup);

      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();

      component.updateAnnotationStyleForm.controls.angle.markAsDirty();
      component.updateAnnotationStyleForm.controls.transparency.markAsDirty();
      component.updateAnnotationStyleForm.controls.strokeWidth.markAsDirty();
      component.updateAnnotationStyleForm.controls.fontFamily.markAsDirty();
      component.updateAnnotationStyleForm.controls.fontSize.markAsDirty();
      component.updateAnnotationStyleForm.controls.fontWeight.markAsDirty();
      component.updateAnnotationStyleForm.controls.linePattern.markAsDirty();
      component.updateAnnotationStyleForm.patchValue({
        angle: 123.45,
        transparency: 80,
        strokeWidth: 8,
        fontFamily: 'font Family',
        fontSize: '12',
        fontWeight: 'font Weight',
        linePattern: 1,
      });

      tick(1001);

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith('gid1', expect.any(Function));
      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const group = { id: 'group-to-update' } as AnnotationGroup;
      updateFn(group);
      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(group, {
        angle: 123.45,
        baseStrokeDashArray: [10, 3],
        fontFamily: 'font Family',
        fontSize: '12',
        fontWeight: 'font Weight',
        linePattern: 1,
        opacity: 0.2,
        selectedAnnotationIds: ['id_1'],
        strokeWidth: 8,
      });
    }));

    it('should set linePattern to null when baseStrokeDashArray is not defined on line annotation', fakeAsync(() => {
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
            angle: 12.3,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();

      component.updateAnnotationStyleForm.controls.linePattern.markAsDirty();
      component.updateAnnotationStyleForm.patchValue({
        linePattern: 0,
      });
      tick(1001);
      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith('gid1', expect.any(Function));

      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const group = { id: 'group-to-update' } as AnnotationGroup;
      updateFn(group);
      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(group, {
        baseStrokeDashArray: null,
        linePattern: 0,
        selectedAnnotationIds: ['id_1'],
      });
    }));

    it('should not show different values for linePattern when line and triangle have same baseStrokeDashArray', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_circle',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.arrow,
            opacity: 1,
            strokeWidth: 2,
            groupId: 'gid1',
          },
          {
            id: 'id_line',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.arrow,
            opacity: 1,
            strokeWidth: 2,
            baseStrokeDashArray: [10, 3],
            groupId: 'gid1',
          },
          {
            id: 'id_triangle',
            type: AnnotationType.triangle,
            groupType: AnnotationGroupType.arrow,
            opacity: 1,
            strokeWidth: 2,
            baseStrokeDashArray: [10, 3],
            groupId: 'gid1',
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_circle', 'id_line', 'id_triangle']);

      createComponent();

      expect(component.updateAnnotationStyleForm.controls.linePattern.value).toEqual(1);
    });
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
              type: AnnotationType.circle,
              groupType: testCase.groupType,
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

  describe('canApplyPointStyle$', () => {
    [
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.autoCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.lengthTakeoff, expected: true },
      { groupType: AnnotationGroupType.arrow, expected: true },
      { groupType: 'another', expected: false },
    ].forEach((testCase) => {
      it(`should emit (${testCase.expected}) if groupType is ${testCase.groupType} and selected annotation is ${AnnotationType.circle}`, (done) => {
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
              groupType: testCase.groupType as AnnotationGroupType,
            },
          ],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(testCase.groupType as AnnotationGroupType);

        createComponent();

        component.canApplyPointStyle$.subscribe((allowed) => {
          expect(allowed).toEqual(testCase.expected);
          done();
        });
      });
    });

    it('should emit false if selected annotation is not circle', (done) => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'Text',
            radius: 5,
            opacity: 1,
            strokeWidth: 8,
            groupId: 'gid1',
            groupType: AnnotationGroupType.lengthTakeoff,
          },
        ],
      } as AnnotationGroup);

      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
      annotationsFacade.annotationGroupType$ = of(AnnotationGroupType.lengthTakeoff);

      createComponent();

      component.canApplyPointStyle$.subscribe((allowed) => {
        expect(allowed).toEqual(false);
        done();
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
              groupType: AnnotationGroupType.lengthTakeoff,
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
              groupType: expected ? AnnotationGroupType.lengthTakeoff : AnnotationGroupType.arrow,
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
              groupType: expected ? AnnotationGroupType.dimension : ('unknown' as AnnotationGroupType),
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

    [
      { groupType: AnnotationGroupType.polygonWorkspace, expected: true },
      { groupType: AnnotationGroupType.rectangularWorkspace, expected: true },
      { groupType: AnnotationGroupType.areaTakeoff, expected: true },
      { groupType: MiscFabricGroupType.polygonCircle, expected: true },
      { groupType: AnnotationGroupType.polygon, expected: true },
      { groupType: AnnotationGroupType.rectangle, expected: true },
      { groupType: AnnotationGroupType.circle, expected: true },
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.autoCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.lengthTakeoff, expected: true },
      { groupType: AnnotationGroupType.arrow, expected: true },
      { groupType: AnnotationGroupType.freehandHighlighter, expected: true },
      { groupType: AnnotationGroupType.lineHighlighter, expected: true },
      { groupType: AnnotationGroupType.pen, expected: true },
      { groupType: AnnotationGroupType.pathway, expected: true },
      { groupType: 'another', expected: false },
    ].forEach((testCase) => {
      it(`should emit (${testCase.expected}) if annotation groupType is ${testCase.groupType}`, (done) => {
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
              groupType: testCase.groupType,
            },
          ],
        } as AnnotationGroup);

        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(testCase.groupType as AnnotationGroupType);

        createComponent();
        component.canApplyStrokeWidth$.subscribe((allowed) => {
          expect(allowed).toEqual(testCase.expected);
          done();
        });
      });
    });
  });

  describe('canApplyTransparency$', () => {
    [
      { groupType: AnnotationGroupType.polygonWorkspace, expected: true },
      { groupType: AnnotationGroupType.rectangularWorkspace, expected: true },
      { groupType: AnnotationGroupType.areaTakeoff, expected: true },
      { groupType: MiscFabricGroupType.polygonCircle, expected: true },
      { groupType: AnnotationGroupType.polygon, expected: true },
      { groupType: AnnotationGroupType.rectangle, expected: true },
      { groupType: AnnotationGroupType.circle, expected: true },
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.autoCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.lengthTakeoff, expected: true },
      { groupType: AnnotationGroupType.arrow, expected: true },
      { groupType: AnnotationGroupType.freehandHighlighter, expected: true },
      { groupType: AnnotationGroupType.lineHighlighter, expected: true },
      { groupType: AnnotationGroupType.pen, expected: true },
      { groupType: AnnotationGroupType.pathway, expected: true },
      { groupType: AnnotationGroupType.avoidanceArea, expected: true },
      { groupType: 'another', expected: false },
    ].forEach((testCase) => {
      it(`should emit (${testCase.expected}) if annotation groupType is ${testCase.groupType}`, (done) => {
        annotationsFacade.selectedAnnotationGroup$ = of({
          annotations: [
            {
              id: 'id_1',
              opacity: 1,
              strokeWidth: 8,
              baseStrokeDashArray: [10, 3],
              groupId: 'gid1',
              type: AnnotationType.line,
              groupType: testCase.groupType,
            },
          ],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(testCase.groupType as AnnotationGroupType);

        createComponent();

        component.canApplyTransparency$.subscribe((allowed) => {
          expect(allowed).toEqual(testCase.expected);
          done();
        });
      });
    });
  });

  describe('canApplyLinePattern$', () => {
    [true, false].forEach((expected) => {
      it(`should emit (${expected}) if groupType is ${expected ? '' : 'not'} connectedPolygon)`, (done) => {
        const annotationGroup: AnnotationGroup = {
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
              groupType: expected ? AnnotationGroupType.polygon : ('unknown' as AnnotationGroupType),
            },
          ],
        } as AnnotationGroup;

        annotationsFacade.selectedAnnotationGroup$ = of(annotationGroup);

        annotationsFacade.selectedAnnotationIds$ = of(['id_1']);
        annotationsFacade.annotationGroupType$ = of(
          expected ? AnnotationGroupType.polygon : ('unknown' as AnnotationGroupType)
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
      { groupType: AnnotationGroupType.pen, expected: 'stylesFeature.style.strokeWidth' },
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
      { groupType: AnnotationGroupType.pen, expected: 'stylesFeature.style.strokeWidthRequired' },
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
      { groupType: AnnotationGroupType.pen, expected: 'stylesFeature.style.strokeWidthValidation' },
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
    it('should call annotationsFacade.scheduleAnnotationGroupUpdate when point style changes', () => {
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

      component.onPointStyleChanged({ circleStyle: CircleStyle.triangle, symbolPointId: 'symbol_point_id' });

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith('gid1', expect.any(Function));
      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const group = { id: 'group-to-update' } as AnnotationGroup;
      updateFn(group);
      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(group, {
        selectedAnnotationIds: ['id_1'],
        circleStyle: CircleStyle.triangle,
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
