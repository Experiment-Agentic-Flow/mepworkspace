import { DebugElement, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationUpdateHelper, SelectedAnnotationsHelper } from '@hcworkspace/shared/estimating/annotations/util';
import { MockDirective, MockService } from 'ng-mocks';
import { ColorPickerDirective } from 'ngx-color-picker';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { AnnotationColorComponent } from './annotation-color.component';

describe('AnnotationColorComponent', () => {
  let component: AnnotationColorComponent;
  let fixture: ComponentFixture<AnnotationColorComponent>;
  let annotationsFacade: AnnotationsFacade;
  let selectedAnnotationsHelper: SelectedAnnotationsHelper;

  beforeEach(async () => {
    annotationsFacade = MockService(AnnotationsFacade, {
      selectedAnnotationGroup$: EMPTY,
      selectedAnnotationIds$: of([]),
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

    await TestBed.configureTestingModule({
      declarations: [AnnotationColorComponent, MockDirective(ColorPickerDirective)],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: SelectedAnnotationsHelper, useValue: selectedAnnotationsHelper },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AnnotationColorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('initialize', () => {
    it('should create', () => {
      createComponent();
      expect(component).toBeTruthy();
    });

    it('color-picker should not display AlphaChannel input', async () => {
      createComponent();

      fixture.whenStable().then(() => {
        const debugElement: DebugElement = fixture.debugElement.query(By.css('.colorPicker.color-picker-box'));
        const attributes = debugElement.attributes;

        const alphaChannelAttributeName = Object.keys(attributes).find((attr) => attr.includes('cp-alpha-channel'));
        expect(alphaChannelAttributeName).toBeTruthy();

        const alphaChannelAttributeValue = attributes[alphaChannelAttributeName];
        expect(alphaChannelAttributeValue).toEqual('disabled');
      });
    });

    it('color-picker should display AlphaChannel input if enabled', async () => {
      createComponent();

      component.alphaChannel = 'enabled';
      component.ngOnInit();

      fixture.detectChanges();

      fixture.whenStable().then(() => {
        const debugElement: DebugElement = fixture.debugElement.query(By.css('.colorPicker.color-picker-box'));
        const attributes = debugElement.attributes;

        const alphaChannelAttributeName = Object.keys(attributes).find((attr) => attr.includes('cp-alpha-channel'));
        expect(alphaChannelAttributeName).toBeTruthy();

        const alphaChannelAttributeValue = attributes[alphaChannelAttributeName];
        expect(alphaChannelAttributeValue).toEqual('enabled');
      });
    });

    it('should have default value for color if are not selected annotations', () => {
      annotationsFacade.selectedAnnotationGroup$ = of(null as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of([]);

      createComponent();

      component.annotationProperty = 'baseFill';
      component.ngOnInit();

      expect(component.annotationColor).toEqual('#009AD9');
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
    });

    it('should set default value for color if externally provided', () => {
      annotationsFacade.selectedAnnotationGroup$ = of(null as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of([]);

      createComponent();

      component.annotationProperty = 'baseFill';
      component.defaultColor = '#000000';
      component.ngOnInit();

      expect(component.annotationColor).toEqual('#000000');
    });

    ['baseFill', 'baseStroke', 'baseVertexStroke'].forEach(
      (annotationProperty: 'baseFill' | 'baseStroke' | 'baseVertexStroke') => {
        it(`should read '${annotationProperty}' annotation property for first selected annotation`, () => {
          const color = 'test-color';
          const annotations = [
            {
              id: 'id_1',
              type: AnnotationType.circle,
            },
            {
              id: 'id_2',
              type: AnnotationType.line,
            },
            {
              id: 'id_3',
              type: AnnotationType.circle,
            },
          ];

          createComponent();

          annotations.forEach((a) => (a[annotationProperty] = color));
          component.annotationProperty = annotationProperty;

          annotationsFacade.selectedAnnotationGroup$ = of({ annotations } as AnnotationGroup);
          annotationsFacade.selectedAnnotationIds$ = of(['id_1', 'id_3']);

          component.ngOnInit();

          expect(component.annotationColor).toEqual(color);
        });
      }
    );

    ['pointTextColor', 'pointTextBackground'].forEach(
      (annotationProperty: 'pointTextColor' | 'pointTextBackground') => {
        it(`should read '${annotationProperty}' annotation property for first selected annotation`, () => {
          const color = 'test-color';
          const annotations = [
            {
              id: 'id_1',
              type: AnnotationType.circle,
            },
            {
              id: 'id_2',
              type: AnnotationType.line,
            },
            {
              id: 'id_3',
              type: AnnotationType.circle,
            },
          ];

          createComponent();

          annotations.forEach((a) => (a[annotationProperty] = color));
          component.annotationProperty = annotationProperty;

          annotationsFacade.selectedAnnotationGroup$ = of({ annotations } as AnnotationGroup);
          annotationsFacade.selectedAnnotationIds$ = of(['id_1', 'id_3']);

          component.ngOnInit();

          expect(component.annotationColor).toEqual(color);
        });
      }
    );

    it('should read color from the first annotation that has the property', () => {
      const color = '#aa0000';
      const annotations = [
        {
          id: 'id_line',
          type: AnnotationType.line,
          baseStroke: '#000000',
        },
        {
          id: 'id_triangle',
          type: AnnotationType.triangle,
          baseFill: color,
          baseStroke: '#000000',
          baseVertexStroke: '#bb0000',
        },
      ];

      createComponent();

      component.annotationProperty = 'baseFill';

      annotationsFacade.selectedAnnotationGroup$ = of({ annotations } as AnnotationGroup);
      annotationsFacade.selectedAnnotationIds$ = of(['id_line', 'id_triangle']);

      component.ngOnInit();

      expect(component.annotationColor).toEqual(color);
    });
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
            groupId: 'gid1',
            baseFill: '#009AD9',
          },
        ],
        id: 'gid1',
      } as AnnotationGroup);
      const selectedAnnotationIdsSubject = new BehaviorSubject<string[]>(['id_1']);
      annotationsFacade.selectedAnnotationIds$ = selectedAnnotationIdsSubject.asObservable();

      createComponent();
      component.annotationProperty = 'baseFill';

      component.onColorPickerChanged('#009AD9');

      selectedAnnotationIdsSubject.next(['other_id']);
      tick(1000);
      flush();

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).not.toHaveBeenCalled();
    }));

    it('should call annotationsFacade.scheduleAnnotationGroupUpdate when baseFill color value changes', fakeAsync(() => {
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'id_1',
            pointText: 'Text',
            radius: 5,
            opacity: 1,
            strokeWidth: 8,
            groupId: 'gid1',
            baseFill: 'default',
          },
        ],
        id: 'gid1',
      } as AnnotationGroup);
      const selectedAnnotationIdsSubject = new BehaviorSubject<string[]>(['id_1']);
      annotationsFacade.selectedAnnotationIds$ = selectedAnnotationIdsSubject.asObservable();

      createComponent();
      selectedAnnotationIdsSubject.next(['test-annotation-id']);
      component.annotationProperty = 'baseFill';

      component.onColorPickerChanged('test-color1');
      tick(5); // 5
      component.onColorPickerChanged('test-color2');
      tick(10); // 15
      component.onColorPickerChanged('test-color3');

      tick(15); // 30
      flush();

      expect(component.colorPickerOpen).toEqual(false);

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith('gid1', expect.any(Function));
      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.calls[0][1];
      const group = { annotations: [{}] } as AnnotationGroup;
      updateFn(group);
      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(group, {
        baseFill: 'test-color3',
        selectedAnnotationIds: ['test-annotation-id'],
      });
    }));
  });
});
