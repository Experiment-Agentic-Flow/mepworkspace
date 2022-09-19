import { Directive, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup, AnnotationPropertiesToUpdate } from '@hcworkspace/shared/annotations/model';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AnnotationStyleInputsComponent } from './annotation-style-inputs.component';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { DxSelectBoxModule } from 'devextreme-angular';
const { GROUP_TYPE, TYPE } = AnnotationsConstants;

@Directive({ selector: '[formGroup]' })
class FormGroupStubDirective {
  @Input() formGroup;
}

describe('AnnotationStyleInputsComponent', () => {
  let component: AnnotationStyleInputsComponent;
  let fixture: ComponentFixture<AnnotationStyleInputsComponent>;
  let annotationsFacade: AnnotationsFacade;
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async () => {
    component = undefined;
    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = EMPTY;
    annotationsFacade.selectedAnnotationIds$ = EMPTY;
    annotationsFacade.annotationGroupType$ = EMPTY;

    await TestBed.configureTestingModule({
      imports: [
        DxSelectBoxModule,
        TranslocoTestingModule,
        FormsModule,
        ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),
      ],
      declarations: [AnnotationStyleInputsComponent, FormGroupStubDirective],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TranslocoService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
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
    it('should create a input style formGroup with empty values', () => {
      annotationsFacade.selectedAnnotationGroup$ = of(null as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of([]);

      createComponent();
      component.ngOnInit();

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.pointSize.value).toEqual({ value: 0 });
      expect(component.pointLabel.value).toEqual({ value: '' });
      expect(component.linePattern.value).toEqual({ value: 0 });
      expect(component.strokeWidth.value).toEqual({ value: 0 });
      expect(component.transparency.value).toEqual({ value: 0 });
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
            linePattern: { name: 'en.stylesFeature.style.dashed', strokeDashArray: [10, 3] },
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngOnInit();

      expect(component.updateAnnotationStyleForm).toBeDefined();
      expect(component.pointSize.value).toEqual([5]);
      expect(component.pointLabel.value).toEqual(['Text']);
      expect(component.linePattern.value).toEqual(1);
      expect(component.strokeWidth.value).toEqual([8]);
      expect(component.transparency.value).toEqual([30]);
    });
  });

  describe('ngAfterViewInit', () => {
    it('should call annotationsFacade.updateAnnotationProperties when pointSize value changes', fakeAsync(() => {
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
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        pointSize: 10,
      });
      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        radius: 10,
      });
    }));

    it('should call annotationsFacade.updateAnnotationProperties when pointLabel value changes', fakeAsync(() => {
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
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        pointLabel: 'Texty',
      });
      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        pointText: 'Texty',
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
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        linePattern: 1,
      });
      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        linePattern: { name: 'Dashed', strokeDashArray: [10, 3] },
        baseStrokeDashArray: [10, 3],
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
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        strokeWidth: 15,
      });
      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        strokeWidth: 15,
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
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();
      component.ngAfterViewInit();

      component.updateAnnotationStyleForm.patchValue({
        transparency: 80,
      });
      tick(1001);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        opacity: 0.2,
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
});
