import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { MockModule, MockService } from 'ng-mocks';
import { ColorPickerModule } from 'ngx-color-picker';
import { BehaviorSubject, EMPTY, of } from 'rxjs';

import { AnnotationColorComponent } from './annotation-color.component';

describe('AnnotationColorComponent', () => {
  let component: AnnotationColorComponent;
  let fixture: ComponentFixture<AnnotationColorComponent>;
  let annotationsFacade: AnnotationsFacade;

  beforeEach(async () => {
    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = EMPTY;
    annotationsFacade.selectedAnnotationIds$ = EMPTY;

    await TestBed.configureTestingModule({
      imports: [MockModule(ColorPickerModule)],
      declarations: [AnnotationColorComponent],
      providers: [{ provide: AnnotationsFacade, useValue: annotationsFacade }],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AnnotationColorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('initialize', () => {
    it('should have default value for color if are not selected annotations', () => {
      annotationsFacade.selectedAnnotationGroup$ = of(null as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of([]);

      createComponent();

      component.annotationProperty = 'baseFill';
      component.ngOnInit();

      expect(component.annotationColor).toEqual('#009AD9');
      expect(component.newColor).toEqual('#009AD9');
    });

    it('should have default value for color if the selected annotation has undefined the color property', () => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            baseFill: undefined,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

      createComponent();

      component.annotationProperty = 'baseFill';
      component.ngOnInit();

      expect(component.annotationColor).toEqual('#009AD9');
      expect(component.newColor).toEqual('#009AD9');
    });

    ['baseFill', 'baseStroke', 'baseVertexStroke'].forEach(
      (annotationProperty: 'baseFill' | 'baseStroke' | 'baseVertexStroke') => {
        it(`should read '${annotationProperty}' annotation property for first selected annotation`, () => {
          const color = 'test-color';
          const annotations = [
            {
              id: 'id_1',
              type: 'circle',
            },
            {
              id: 'id_2',
              type: 'line',
            },
            {
              id: 'id_3',
              type: 'circle',
            },
          ];

          createComponent();

          annotations.forEach((a) => (a[annotationProperty] = color));
          component.annotationProperty = annotationProperty;

          annotationsFacade.selectedAnnotationGroup$ = of({ annotations } as AnnotationGroup);
          annotationsFacade.selectedAnnotationIds$ = of(['id_1', 'id_3']);

          component.ngOnInit();

          expect(component.annotationColor).toEqual(color);
          expect(component.newColor).toEqual(color);
        });
      }
    );
  });

  describe('colorChanged$', () => {
    it('should not call annotationsFacade.updateAnnotationProperties when baseFill color is the same', fakeAsync(() => {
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
            baseFill: '#009AD9',
          },
        ],
        id: 'gid1'
      } as AnnotationGroup);
      const selectedAnnotationIdsSubject = new BehaviorSubject<string[]>(['id_1']);
      annotationsFacade.selectedAnnotationIds$ = selectedAnnotationIdsSubject.asObservable();

      createComponent();
      component.annotationProperty = 'baseFill';

      component.onColorPickerChanged('#009AD9');

      selectedAnnotationIdsSubject.next(['other_id']);
      tick(1000);
      flush();

      expect(annotationsFacade.updateAnnotationProperties).not.toHaveBeenCalled();
    }));

    it('should call annotationsFacade.updateAnnotationProperties when baseFill color value changes', fakeAsync(() => {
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
            baseFill: 'default',
          },
        ],
        id: 'gid1'
      } as AnnotationGroup);
      const selectedAnnotationIdsSubject = new BehaviorSubject<string[]>(['id_1']);
      annotationsFacade.selectedAnnotationIds$ = selectedAnnotationIdsSubject.asObservable();

      createComponent();
      component.annotationProperty = 'baseFill';

      component.onColorPickerChanged('test-color');

      selectedAnnotationIdsSubject.next(['other_id']);
      tick(1000);
      flush();

      expect(component.newColor).toEqual('test-color');
      expect(component.colorPickerOpen).toEqual(false);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith({
        groupId: 'gid1',
        selectedAnnotationIds: ['id_1'],
        baseFill: 'test-color',
      });
    }));
  });
});
