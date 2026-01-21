import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationPropertiesToUpdate,
  CircleStyle,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationUpdateHelper, LinePatternProvider } from '@hcworkspace/shared/estimating/annotations/util';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AnnotationStyleComponent } from './annotation-style.component';

describe('AnnotationStyleComponent', () => {
  let annotationsFacade: AnnotationsFacade;
  let annotationStylesApi: AnnotationStylesApi;

  beforeEach(async () => {
    annotationsFacade = MockService(AnnotationsFacade, {
      selectedAnnotationGroups: signal([]),
      selectedAnnotationStyleId$: of(undefined),
      scheduleAnnotationGroupsUpdate: jest.fn(),
      updateHelper: MockService(AnnotationUpdateHelper, {
        updateGroup_setProperties: jest.fn(),
      }),
    });

    annotationStylesApi = MockService(AnnotationStylesApi, {
      jobStyles: signal([]),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [AnnotationStyleComponent, MockComponent(StyleSelectorComponent)],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AnnotationStylesApi, useValue: annotationStylesApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  let component: AnnotationStyleComponent;
  let fixture: ComponentFixture<AnnotationStyleComponent>;
  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });
  function createComponent() {
    fixture = TestBed.createComponent(AnnotationStyleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('onSelectedAnnotationStyleChanged', () => {
    it('happy', () => {
      // Arrange
      const jobStyles = signal<Style[]>([
        {
          id: 'test-style-id1',
          fillColor: 'fill-color',
          highlighterColor: 'highlighter-color',
          highlighterWidth: 33,
          lineColor: 'line-color',
          linePattern: LinePatternType.DashDot,
          name: 'Test Style',
          pointColor: 'point-color',
          pointSize: 11,
          pointStyle: CircleStyle.symbolPoint,
          strokeWidth: 22,
          transparency: 0.4,
          annotationDescription: 'Annotation Description',
          industries: [Industry.Electrical, Industry.Mechanical],
          jobId: 'test-job-id',
          opacity: 0.6,
          pointText: 'point-text',
          sourceId: 'source-id',
          symbolPointId: 'symbol-point-id',
        },
      ]);
      jest.spyOn(annotationStylesApi, 'jobStyles').mockImplementation(jobStyles);

      const lineHighlighterGroup = {
        id: 'test-group-id1',
        annotations: [{ groupType: AnnotationGroupType.lineHighlighter }],
      } as AnnotationGroup;
      const lengthTakeoffGroup = {
        id: 'test-group-id2',
        annotations: [{ groupType: AnnotationGroupType.lengthTakeoff }],
      } as AnnotationGroup;
      const freehandHighlighterGroup = {
        id: 'test-group-id3',
        annotations: [{ groupType: AnnotationGroupType.freehandHighlighter }],
      } as AnnotationGroup;
      const circleGroup = {
        id: 'test-group-id4',
        annotations: [{ groupType: AnnotationGroupType.circle }],
      } as AnnotationGroup;
      const noteGroup = {
        id: 'test-group-id5',
        annotations: [{ groupType: AnnotationGroupType.note }],
      } as AnnotationGroup;
      const pathwayGroup = {
        id: 'test-group-id6',
        annotations: [{ groupType: AnnotationGroupType.pathway }],
      } as AnnotationGroup;
      const avoidanceAreaGroup = {
        id: 'test-group-id7',
        annotations: [{ groupType: AnnotationGroupType.avoidanceArea }],
      } as AnnotationGroup;

      const selectedAnnotationGroups = signal<AnnotationGroup[]>([
        lineHighlighterGroup,
        lengthTakeoffGroup,
        freehandHighlighterGroup,
        circleGroup,
        noteGroup,
        pathwayGroup,
        avoidanceAreaGroup,
      ]);
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(selectedAnnotationGroups);

      jest.spyOn(annotationsFacade, 'scheduleAnnotationGroupsUpdate').mockImplementation((groups, update) => {
        expect(annotationsFacade.updateHelper.updateGroup_setProperties).not.toHaveBeenCalled();
        groups.forEach((group) => update(group));
      });

      // Act
      createComponent().onSelectedAnnotationStyleChanged('test-style-id1');

      // Assert
      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledTimes(7);

      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(lineHighlighterGroup, {
        styleId: 'test-style-id1',
        baseStroke: 'highlighter-color',
        strokeWidth: 33,
      } as AnnotationPropertiesToUpdate);

      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(lengthTakeoffGroup, {
        styleId: 'test-style-id1',
        baseFill: 'fill-color',
        baseStroke: 'line-color',
        baseStrokeDashArray: LinePatternProvider.getStrokeDashArrayFromLinePatternType(LinePatternType.DashDot),
        baseVertexStroke: 'point-color',
        circleStyle: CircleStyle.symbolPoint,
        customDescription: 'Annotation Description',
        opacity: 0.6,
        pointText: 'point-text',
        radius: 11,
        strokeWidth: 22,
        symbolPointId: 'symbol-point-id',
      } as AnnotationPropertiesToUpdate);

      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(freehandHighlighterGroup, {
        styleId: 'test-style-id1',
        baseStroke: 'highlighter-color',
        strokeWidth: 33,
      } as AnnotationPropertiesToUpdate);

      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(circleGroup, {
        styleId: 'test-style-id1',
        baseFill: 'fill-color',
        baseVertexStroke: 'point-color',
        opacity: 0.6,
        strokeWidth: 22,
      });

      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(noteGroup, {
        styleId: 'test-style-id1',
        baseFill: 'fill-color',
      } as AnnotationPropertiesToUpdate);

      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(pathwayGroup, {
        styleId: 'test-style-id1',
        baseFill: jobStyles()[0].fillColor,
        baseVertexStroke: jobStyles()[0].pointColor,
        baseStroke: jobStyles()[0].lineColor,
        radius: jobStyles()[0].pointSize,
        strokeWidth: jobStyles()[0].strokeWidth,
      } as AnnotationPropertiesToUpdate);

      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(avoidanceAreaGroup, {
        styleId: 'test-style-id1',
        baseFill: jobStyles()[0].fillColor,
        baseVertexStroke: jobStyles()[0].pointColor,
        baseStrokeDashArray: LinePatternProvider.getStrokeDashArrayFromLinePatternType(jobStyles()[0].linePattern),
        strokeWidth: jobStyles()[0].strokeWidth,
        opacity: jobStyles()[0].opacity,
        customDescription: jobStyles()[0].annotationDescription,
      } as AnnotationPropertiesToUpdate);
    });

    it('should do not update customDescription for avoidanceArea if style annotationDescription is empty', () => {
      // Arrange
      const jobStyles = signal<Style[]>([
        {
          id: 'test-style-id1',
          fillColor: 'fill-color',
          highlighterColor: 'highlighter-color',
          highlighterWidth: 33,
          lineColor: 'line-color',
          linePattern: LinePatternType.DashDot,
          name: 'Test Style',
          pointColor: 'point-color',
          pointSize: 11,
          pointStyle: CircleStyle.symbolPoint,
          strokeWidth: 22,
          transparency: 0.4,
          annotationDescription: undefined,
          industries: [Industry.Electrical, Industry.Mechanical],
          jobId: 'test-job-id',
          opacity: 0.6,
          pointText: 'point-text',
          sourceId: 'source-id',
          symbolPointId: 'symbol-point-id',
        } as Style,
      ]);
      jest.spyOn(annotationStylesApi, 'jobStyles').mockImplementation(jobStyles);
      const avoidanceAreaGroup = {
        id: 'test-group-id7',
        customDescription: 'custom-description',
        annotations: [{ groupType: AnnotationGroupType.avoidanceArea }],
      } as AnnotationGroup;
      const selectedAnnotationGroups = signal<AnnotationGroup[]>([avoidanceAreaGroup]);
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(selectedAnnotationGroups);
      jest.spyOn(annotationsFacade, 'scheduleAnnotationGroupsUpdate').mockImplementation((groups, update) => {
        expect(annotationsFacade.updateHelper.updateGroup_setProperties).not.toHaveBeenCalled();
        groups.forEach((group) => update(group));
      });

      // Act
      createComponent().onSelectedAnnotationStyleChanged('test-style-id1');

      // Assert
      expect(annotationsFacade.updateHelper.updateGroup_setProperties).toHaveBeenCalledWith(avoidanceAreaGroup, {
        styleId: 'test-style-id1',
        baseFill: jobStyles()[0].fillColor,
        baseVertexStroke: jobStyles()[0].pointColor,
        baseStrokeDashArray: LinePatternProvider.getStrokeDashArrayFromLinePatternType(jobStyles()[0].linePattern),
        strokeWidth: jobStyles()[0].strokeWidth,
        opacity: jobStyles()[0].opacity,
        customDescription: avoidanceAreaGroup.customDescription,
      });
    });

    it('should log error if the selected style is not a job style', () => {
      const jobStyles = signal<Style[]>([]);
      jest.spyOn(annotationStylesApi, 'jobStyles').mockImplementation(jobStyles);

      createComponent().onSelectedAnnotationStyleChanged('test-style-id1');

      expect(TestBed.inject(Logger).error).toHaveBeenCalled();
    });
  });
});
