import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { MockModule, MockService } from 'ng-mocks';
import { ColorPickerModule } from 'ngx-color-picker';
import { EMPTY, of } from 'rxjs';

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

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationColorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('initialize', () => {
    it('should have default value for color if are not selected annotations', () => {
      component.annotationProperty = 'baseFill';

      annotationsFacade.selectedAnnotationGroup$ = of(null as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of([]);

      component.ngOnInit();

      expect(component.annotationColor).toEqual('#009AD9');
      expect(component.newColor).toEqual('#009AD9');
    });

    it('should have default value for color if the selected annotation has undefined the color property', () => {
      component.annotationProperty = 'baseFill';
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            baseFill: undefined,
          },
        ],
      } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_1']);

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
    it('should not trigger changed color if the new color is not changed', fakeAsync(() => {
      component.annotationProperty = 'baseFill';
      component.onColorPickerChanged('#009AD9');

      tick(1500);
      flush();

      expect(annotationsFacade.selectedAnnotationColorChanged).not.toHaveBeenCalled();
    }));

    it('should not trigger changed color if the new color is not changed', fakeAsync(() => {
      component.annotationProperty = 'baseFill';

      component.onColorPickerChanged('test-color');

      tick(1500);
      flush();

      expect(component.newColor).toEqual('test-color');
      expect(component.colorPickerOpen).toEqual(false);
      expect(annotationsFacade.selectedAnnotationColorChanged).toHaveBeenCalledWith('baseFill', 'test-color');
    }));
  });
});
