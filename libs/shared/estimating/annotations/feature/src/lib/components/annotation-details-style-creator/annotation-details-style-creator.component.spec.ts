import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  ObjectConnectionIds,
} from '@hcworkspace/shared/estimating/annotations/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AnnotationDetailsStyleCreator } from './annotation-details-style-creator.component';

describe('AnnotationDetailsStyleCreator', () => {
  let component: AnnotationDetailsStyleCreator;
  let fixture: ComponentFixture<AnnotationDetailsStyleCreator>;
  let stylesFacade: StylesFacade;
  let annotationsFacade: AnnotationsFacade;

  beforeEach(async () => {
    stylesFacade = MockService(StylesFacade, {
      jobStyles$: EMPTY,
    });

    annotationsFacade = MockService(AnnotationsFacade, {
      selectedAnnotationGroup$: EMPTY,
      selectedAnnotation$: EMPTY,
      selectedAnnotationStyleId$: EMPTY,
    });

    await TestBed.configureTestingModule({
      declarations: [AnnotationDetailsStyleCreator, MockComponent(DxPopupComponent)],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
      ],
      providers: [
        { provide: StylesFacade, useValue: stylesFacade },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AnnotationDetailsStyleCreator);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('openStyleCreationModal', () => {
    it('should open the style creation modal', () => {
      createComponent();

      component.openStyleCreationModal();

      expect(component.isStyleCreationModalVisible).toEqual(true);
    });
  });

  describe('cancelStyleCreationModal', () => {
    it('should close the style creation modal', () => {
      createComponent();

      component.cancelStyleCreationModal();

      expect(component.isStyleCreationModalVisible).toEqual(false);
      expect(component.newStyleCreatedName).toEqual('');
      expect(component.isNewStyleNameDuplicate).toEqual(false);
    });
  });

  describe('saveStyle', () => {
    it('should save the new created style with the properties from annotation details side panel and properties from the selected style', () => {
      annotationsFacade.selectedAnnotationStyleId$ = of('selected-style-id');
      annotationsFacade.selectedAnnotation$ = of({
        id: 'selected-annotation-id',
        name: 'selected-annotation-name',
        circleStyle: 'square',
        strokeWidth: 6,
        radius: 5,
        baseStroke: '#ff0000',
        pointText: 'selected-annotation-point-text',
        opacity: 0.79,
        baseVertexStroke: '#ffff00',
        baseFill: '#0000ff',
        symbolPointId: 'selected-annotation-symbol-point-id',
      } as any);
      stylesFacade.jobStyles$ = of([
        {
          id: 'selected-style-id',
          name: 'selected-style-name',
          strokeWidth: 5,
          pointStyle: 'circle',
          highlighterWidth: 3,
          linePattern: 1,
          pointSize: 4,
          lineColor: '#a52a2a',
          highlighterColor: '#a52a2a',
          transparency: 100,
          pointColor: '#a52a2a',
          fillColor: '#a52a2a',
          opacity: 1,
          symbolPointId: 'selected-style-symbol-point-id',
        },
        {
          id: 'other-style-id',
          name: 'other-style-name',
          strokeWidth: 10,
          pointStyle: 'circle',
          highlighterWidth: 10,
          linePattern: 1,
          pointSize: 10,
          lineColor: '#00ff00',
          highlighterColor: '#00ff00',
          transparency: 10,
          pointColor: '#00ff00',
          fillColor: '#00ff00',
          opacity: 0.9,
          symbolPointId: 'other-style-symbol-point-id',
        },
      ] as Style[]);
      createComponent();
      component.newStyleCreatedName = 'new-style-created-name';
      jest.spyOn(stylesFacade, 'createJobStyle');

      component.saveStyle();

      expect(stylesFacade.createJobStyle).toHaveBeenCalledWith({
        id: null,
        name: 'new-style-created-name',
        strokeWidth: 6,
        pointStyle: 'square',
        highlighterWidth: 3,
        linePattern: 1,
        pointSize: 5,
        lineColor: '#ff0000',
        highlighterColor: '#a52a2a',
        transparency: 21,
        pointColor: '#ffff00',
        fillColor: '#0000ff',
        opacity: 0.79,
        symbolPointId: 'selected-annotation-symbol-point-id',
        pointText: 'selected-annotation-point-text',
      } as Style);
      expect(component.isStyleCreationModalVisible).toEqual(false);
      expect(component.newStyleCreatedName).toEqual('');
    });

    it('should set linePattern property with baseStrokeDashArray value if selected annotation is lengthTakeoff', () => {
      annotationsFacade.selectedAnnotationStyleId$ = of('selected-style-id');
      annotationsFacade.selectedAnnotation$ = of({
        id: 'selected-annotation-id',
        name: 'selected-annotation-name',
        groupType: AnnotationGroupType.lengthTakeoff,
        baseStrokeDashArray: [10, 3, 3, 3],
      } as any);
      stylesFacade.jobStyles$ = of([
        {
          id: 'selected-style-id',
          name: 'selected-style-name',
          linePattern: 1,
        },
        {
          id: 'other-style-id',
          name: 'other-style-name',
          linePattern: 4,
        },
      ] as Style[]);
      createComponent();
      component.newStyleCreatedName = 'new-style-created-name';
      jest.spyOn(stylesFacade, 'createJobStyle');

      component.saveStyle();

      expect(stylesFacade.createJobStyle).toHaveBeenCalledWith({
        id: null,
        name: 'new-style-created-name',
        linePattern: 3,
      } as Style);
      expect(component.isStyleCreationModalVisible).toEqual(false);
      expect(component.newStyleCreatedName).toEqual('');
    });

    it('should set highlighterWidth property strokeWidth value and highlighterColor property with baseStroke value if selected annotation is lineHighlighter', () => {
      annotationsFacade.selectedAnnotationStyleId$ = of('selected-style-id');
      annotationsFacade.selectedAnnotation$ = of({
        id: 'selected-annotation-id',
        name: 'selected-annotation-name',
        groupType: AnnotationGroupType.lineHighlighter,
        strokeWidth: 5,
        baseStroke: '#000000',
      } as any);
      stylesFacade.jobStyles$ = of([
        {
          id: 'selected-style-id',
          name: 'selected-style-name',
          highlighterWidth: 3,
          highlighterColor: 'ffff00',
        },
        {
          id: 'other-style-id',
          name: 'other-style-name',
          highlighterWidth: 2,
          highlighterColor: 'ffff00',
        },
      ] as Style[]);
      createComponent();
      component.newStyleCreatedName = 'new-style-created-name';
      jest.spyOn(stylesFacade, 'createJobStyle');

      component.saveStyle();

      expect(stylesFacade.createJobStyle).toHaveBeenCalledWith({
        id: null,
        name: 'new-style-created-name',
        highlighterWidth: 5,
        highlighterColor: '#000000',
        strokeWidth: 5,
        lineColor: '#000000',
      } as Style);
      expect(component.isStyleCreationModalVisible).toEqual(false);
      expect(component.newStyleCreatedName).toEqual('');
    });

    it('should take the properties from the "default" style if no style is present in annotation details side panel', () => {
      annotationsFacade.selectedAnnotationStyleId$ = of(undefined);
      annotationsFacade.selectedAnnotation$ = of({
        id: 'selected-annotation-id',
        name: 'selected-annotation-name',
        strokeWidth: 5,
        radius: 4,
      } as any);
      stylesFacade.jobStyles$ = of([
        {
          id: 'style-id-1',
          name: 'selected-style-name',
          highlighterWidth: 3,
          highlighterColor: 'ffff00',
        },
        {
          id: 'style-id-2',
          name: 'other-style-name',
          highlighterWidth: 2,
          highlighterColor: 'ffff00',
        },
        {
          id: 'default',
          name: 'Default',
          pointStyle: 'circle',
          linePattern: 0,
          pointSize: 3,
          strokeWidth: 3,
          highlighterWidth: 20,
          pointColor: '#084a91',
          fillColor: '#084a91',
          lineColor: '#084a91',
          highlighterColor: '#ffff00',
          transparency: 0,
          industries: [],
          jobId: 'default',
          opacity: 1,
        },
      ] as Style[]);
      createComponent();
      component.newStyleCreatedName = 'new-style-created-name';
      jest.spyOn(stylesFacade, 'createJobStyle');

      component.saveStyle();

      expect(stylesFacade.createJobStyle).toHaveBeenCalledWith({
        id: null,
        name: 'new-style-created-name',
        pointStyle: 'circle',
        linePattern: 0,
        pointSize: 4,
        strokeWidth: 5,
        highlighterWidth: 20,
        pointColor: '#084a91',
        fillColor: '#084a91',
        lineColor: '#084a91',
        highlighterColor: '#ffff00',
        transparency: 0,
        industries: [],
        jobId: 'default',
        opacity: 1,
      } as Style);
      expect(component.isStyleCreationModalVisible).toEqual(false);
      expect(component.newStyleCreatedName).toEqual('');
    });

    it('should do nothing if name already exists in the styles list', () => {
      annotationsFacade.selectedAnnotationStyleId$ = of('selected-style-id');
      annotationsFacade.selectedAnnotation$ = of({
        id: 'selected-annotation-id',
        name: 'selected-annotation-name',
        strokeWidth: 5,
        radius: 4,
      } as any);
      stylesFacade.jobStyles$ = of([
        {
          id: 'selected-style-id',
          name: 'selected-style-name',
          highlighterWidth: 3,
          highlighterColor: 'ffff00',
        },
        {
          id: 'other-style-id',
          name: 'already-existing-style-name',
          highlighterWidth: 2,
          highlighterColor: 'ffff00',
        },
      ] as Style[]);
      createComponent();
      component.newStyleCreatedName = 'already-existing-style-name';
      jest.spyOn(stylesFacade, 'createJobStyle');

      component.saveStyle();

      expect(stylesFacade.createJobStyle).not.toHaveBeenCalled();
    });

    it('should do nothing if name is empty', () => {
      annotationsFacade.selectedAnnotationStyleId$ = of('selected-style-id');
      annotationsFacade.selectedAnnotation$ = of({
        id: 'selected-annotation-id',
        name: 'selected-annotation-name',
        strokeWidth: 5,
        radius: 4,
      } as any);
      stylesFacade.jobStyles$ = of([
        {
          id: 'selected-style-id',
          name: 'selected-style-name',
          highlighterWidth: 3,
          highlighterColor: 'ffff00',
        },
        {
          id: 'other-style-id',
          name: 'already-existing-style-name',
          highlighterWidth: 2,
          highlighterColor: 'ffff00',
        },
      ] as Style[]);
      createComponent();
      component.newStyleCreatedName = '';
      jest.spyOn(stylesFacade, 'createJobStyle');

      component.saveStyle();

      expect(stylesFacade.createJobStyle).not.toHaveBeenCalled();
    });

    it('should do nothing if name is space', () => {
      annotationsFacade.selectedAnnotationStyleId$ = of('selected-style-id');
      annotationsFacade.selectedAnnotation$ = of({
        id: 'selected-annotation-id',
        name: 'selected-annotation-name',
        strokeWidth: 5,
        radius: 4,
      } as any);
      stylesFacade.jobStyles$ = of([
        {
          id: 'selected-style-id',
          name: 'selected-style-name',
          highlighterWidth: 3,
          highlighterColor: 'ffff00',
        },
        {
          id: 'other-style-id',
          name: 'already-existing-style-name',
          highlighterWidth: 2,
          highlighterColor: 'ffff00',
        },
      ] as Style[]);
      createComponent();
      component.newStyleCreatedName = ' ';
      jest.spyOn(stylesFacade, 'createJobStyle');

      component.saveStyle();

      expect(stylesFacade.createJobStyle).not.toHaveBeenCalled();
    });

    it('should take the starting line from point if annotation groupType is highlighter and annotation type is circle', () => {
      annotationsFacade.selectedAnnotationStyleId$ = of('selected-style-id');
      annotationsFacade.selectedAnnotation$ = of({
        id: 'circle-id',
        name: 'selected-annotation-name',
        groupType: AnnotationGroupType.lineHighlighter,
        type: AnnotationType.circle,
        baseFill: '#084a91',
        opacity: 0.01,
        connectionIds: [
          { attach: 'start', lineId: 'starting-line-id' },
          { attach: 'end', lineId: 'ending-line-id' },
        ] as ObjectConnectionIds[],
      } as any);
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'circle-id',
            name: 'circle-name',
            groupType: AnnotationGroupType.lineHighlighter,
            type: AnnotationType.circle,
            baseFill: '#084a91',
            opacity: 0.01,
            connectionIds: [
              { attach: 'start', lineId: 'starting-line' },
              { attach: 'end', lineId: 'ending-line-id' },
            ] as ObjectConnectionIds[],
          } as any,
          {
            id: 'starting-line',
            name: 'line-name',
            groupType: AnnotationGroupType.lineHighlighter,
            type: AnnotationType.line,
            baseFill: '#0000ff',
            opacity: 0.79,
          } as any,
        ] as Annotation[],
      } as AnnotationGroup);
      stylesFacade.jobStyles$ = of([
        {
          id: 'selected-style-id',
          name: 'selected-style-name',
          strokeWidth: 4,
        },
        {
          id: 'other-style-id',
          name: 'already-existing-style-name',
          strokeWidth: 5,
        },
      ] as Style[]);
      createComponent();
      component.newStyleCreatedName = 'new-style-created-name';
      jest.spyOn(stylesFacade, 'createJobStyle');

      component.saveStyle();

      expect(stylesFacade.createJobStyle).toHaveBeenCalledWith({
        id: null,
        name: 'new-style-created-name',
        strokeWidth: 4,
        transparency: 21,
        opacity: 0.79,
        fillColor: '#0000ff',
      } as Style);
    });

    it('should take the ending line in point if the point has no starting line and annotation groupType is highlighter and annotation type is circle', () => {
      annotationsFacade.selectedAnnotationStyleId$ = of('selected-style-id');
      annotationsFacade.selectedAnnotation$ = of({
        id: 'circle-id',
        name: 'selected-annotation-name',
        groupType: AnnotationGroupType.lineHighlighter,
        type: AnnotationType.circle,
        baseFill: '#084a91',
        opacity: 0.01,
        connectionIds: [{ attach: 'end', lineId: 'ending-line-id' }] as ObjectConnectionIds[],
      } as any);
      annotationsFacade.selectedAnnotationGroup$ = of({
        annotations: [
          {
            id: 'circle-id',
            name: 'circle-name',
            groupType: AnnotationGroupType.lineHighlighter,
            type: AnnotationType.circle,
            baseFill: '#084a91',
            opacity: 0.01,
            connectionIds: [{ attach: 'end', lineId: 'ending-line-id' }] as ObjectConnectionIds[],
          } as any,
          {
            id: 'starting-line-id',
            name: 'line-name',
            groupType: AnnotationGroupType.lineHighlighter,
            type: AnnotationType.line,
            baseFill: '#0000ff',
            opacity: 0.79,
          } as any,
          {
            id: 'ending-line-id',
            name: 'ending-line-name',
            groupType: AnnotationGroupType.lineHighlighter,
            type: AnnotationType.line,
            baseFill: '#964B00',
            opacity: 0.3,
          } as any,
        ] as Annotation[],
      } as AnnotationGroup);
      stylesFacade.jobStyles$ = of([
        {
          id: 'selected-style-id',
          name: 'selected-style-name',
          strokeWidth: 4,
        },
        {
          id: 'other-style-id',
          name: 'already-existing-style-name',
          strokeWidth: 5,
        },
      ] as Style[]);
      createComponent();
      component.newStyleCreatedName = 'new-style-created-name';
      jest.spyOn(stylesFacade, 'createJobStyle');

      component.saveStyle();

      expect(stylesFacade.createJobStyle).toHaveBeenCalledWith({
        id: null,
        name: 'new-style-created-name',
        strokeWidth: 4,
        transparency: 70,
        opacity: 0.3,
        fillColor: '#964B00',
      } as Style);
    });
  });

  describe('onContentReady', () => {
    it('should remove "dx-popup-normal" class', () => {
      createComponent();
      component.isStyleCreationModalVisible = true;
      fixture.detectChanges();

      const popup = fixture.debugElement.query(By.css('#style-creation-popup-id'))
        .componentInstance as DxPopupComponent;

      const parentElement = document.createElement('div');
      parentElement.classList.add('dx-popup-normal');

      const contentElement = document.createElement('div');
      parentElement.appendChild(contentElement);

      const args = {
        component: { _$content: [{ style: {} }], content: () => contentElement },
        element: { id: 'style-creation-popup-id' },
      };

      popup.onContentReady.emit(args);

      expect(contentElement.classList.contains('dx-popup-normal')).toEqual(false);
    });
  });
});
