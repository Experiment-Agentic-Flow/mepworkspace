import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  AnnotationGroupType,
  MultiDrawingLink,
} from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasTool, CanvasTooltipInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { HoverPanelComponent } from './hover-panel.component';

describe('HoverPanelComponent', () => {
  let component: HoverPanelComponent;
  let fixture: ComponentFixture<HoverPanelComponent>;
  let drawingsApi: DrawingsApi;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let annotationsApi: AnnotationsApi;

  function createComponent(inputs: { links?: { title: string; linkData: any }[] } = {}) {
    fixture = TestBed.createComponent(HoverPanelComponent);
    component = fixture.componentInstance;
    if ('links' in inputs) {
      fixture.componentRef.setInput('links', inputs.links);
    }
    fixture.detectChanges();
    return component;
  }

  beforeEach(async () => {
    const drawing = {
      id: 'mockDrawingId1',
      name: 'MockSVGDrawing',
      scale: {
        id: 'scale1',
        name: "1' = 10 feet",
        screenLength: 1.0,
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false,
        },
        drawingLength: 10.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false,
        },
      },
      imagePath: 'mock-image-path',
      pngPath: 'mock-png-path',
    } as Drawing;

    const defaultDrawings = [
      drawing,
      {
        id: 'mockDrawingId2',
        name: 'MockSVGDrawing2',
        order: 1,
        isDigitalDrawing: true,
      },
      {
        id: 'mockDrawingId3',
        name: 'MockSVGDrawing3',
        order: 2,
        isDigitalDrawing: true,
      },
      {
        id: 'mockDrawingId4',
        name: 'MockSVGDrawing4',
        order: 3,
        isDigitalDrawing: true,
      },
    ] as Drawing[];

    drawingsApi = MockService(DrawingsApi, {
      activeDrawingScale$: EMPTY,
      allActiveDrawings$: of(defaultDrawings),
      allActiveDrawings: signal(defaultDrawings),
      selectedDrawing$: of(drawing),
      selectDrawing: jest.fn(),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      canvasTool: signal<CanvasTool>(undefined),
      canvasTooltip: signal<CanvasTooltipInfo>(null),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    annotationsApi = MockService(AnnotationsApi, {
      get annotationGroups() {
        return signal([]);
      },
    });

    await TestBed.configureTestingModule({
      declarations: [HoverPanelComponent],
      providers: [
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: AnnotationsApi, useValue: annotationsApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('followLink', () => {
    it('should call changeDrawing with the correct drawingId', () => {
      const linkData = {
        drawingId: 'mockDrawingId1',
        groupId: 'mockGroupId',
        viewport: null,
      };
      const hoverInfo = [
        {
          title: 'Test Drawing',
          linkData,
        },
      ];
      createComponent(hoverInfo['linkData']);

      component.followLink(linkData);

      expect(sharedGraphicalTakeoffFacade.selectAnnotationsByMeasurementIdsOnDrawing).toHaveBeenCalledWith(
        [linkData.groupId],
        linkData.drawingId,
        false
      );
    });

    it('should not call changeDrawing if the drawingId is not found', () => {
      const linkData = {
        drawingId: 'nonExistentDrawingId',
        viewport: null,
      };
      const hoverInfo = [
        {
          title: 'Test Drawing',
          linkData,
        },
      ];
      createComponent(hoverInfo['linkData']);
      component.followLink(linkData);
      expect(sharedGraphicalTakeoffFacade.selectAnnotationsByMeasurementIdsOnDrawing).not.toHaveBeenCalled();
    });

    it('should set displayHoverPanel to false and hoverInfo to null after following a link', () => {
      const linkData = {
        drawingId: 'mockDrawingId1',
        viewport: null,
      };
      const hoverInfo = [
        {
          title: 'Test Drawing',
          linkData,
        },
      ];
      createComponent(hoverInfo['linkData']);

      component.followLink(linkData);

      expect(component.displayHoverPanel).toBeFalsy();
      expect(component.hoverInfoList).toBeNull();
    });

    it('should set next drawing viewport when viewport is provided', () => {
      const linkData = {
        drawingId: 'mockDrawingId1',
        viewport: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
      };
      const hoverInfo = [
        {
          title: 'Test Drawing',
          linkData,
        },
      ];
      createComponent(hoverInfo['linkData']);

      component.followLink(linkData);

      expect(sharedGraphicalTakeoffFacade.setNextDrawingViewport).toHaveBeenCalledWith({
        drawingId: 'mockDrawingId1',
        viewport: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
      });
    });
  });

  describe('toggleHoverPanel', () => {
    it('should display hover panel and set hoverInfo when display=true', fakeAsync(() => {
      drawingsApi.allActiveDrawings = signal([{ id: 'drawingId', name: 'drawing name' }] as Drawing[]);

      const canvasTooltip = signal<CanvasTooltipInfo>(null);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);

      createComponent();

      const multiDrawingLink: MultiDrawingLink = {
        linkRevisionId: 'drawingId',
        allCounts: [],
        linkDrawingName: 'drawing name',
        linkGroupId: 'groupId',
        linkPointId: 'pointId',
        thisDrawingName: 'this drawing name',
        thisRevisionId: 'thisRevisionId',
      };

      const canvasTooltipInfo: CanvasTooltipInfo = {
        coords: new fabric.Point(1, 1),
        display: true,
        groupType: AnnotationGroupType.manualCountTakeoff,
        multiDrawingLink,
      };

      canvasTooltip.set(canvasTooltipInfo);
      fixture.detectChanges();

      expect(component.hoverInfoList).toEqual([
        { linkData: { drawingId: 'drawingId', groupId: 'groupId' }, title: 'drawing name' },
      ]);
      expect(component.displayHoverPanel).toBeTruthy();
    }));

    it('should hide hover panel and clear hoverInfo when canvas tooltip is null', fakeAsync(() => {
      const canvasTooltip = signal<CanvasTooltipInfo>(null);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);
      createComponent();

      expect(component.hoverInfoList).toBe(null);
      expect(component.displayHoverPanel).toBeFalsy();
    }));

    it('should not set hoverInfo when multiDrawingLink is not set', () => {
      const canvasTooltip = signal<CanvasTooltipInfo>(null);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);
      createComponent();

      const canvasTooltipInfo: CanvasTooltipInfo = {
        coords: new fabric.Point(1, 1),
        display: true,
        groupType: AnnotationGroupType.manualCountTakeoff,
        multiDrawingLink: null,
      };

      canvasTooltip.set(canvasTooltipInfo);
      fixture.detectChanges();

      expect(component.hoverInfoList).toBeArrayOfSize(0);
    });

    it('should not set hoverInfo when drawing list is empty', () => {
      drawingsApi.allActiveDrawings = signal([] as Drawing[]);
      const canvasTooltip = signal<CanvasTooltipInfo>(null);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);
      createComponent();

      const canvasTooltipInfo: CanvasTooltipInfo = {
        coords: new fabric.Point(1, 1),
        display: true,
        groupType: AnnotationGroupType.manualCountTakeoff,
        multiDrawingLink: {
          linkRevisionId: 'drawingId',
          allCounts: [],
          linkDrawingName: 'drawing name',
          linkGroupId: 'groupId',
          linkPointId: 'pointId',
          thisDrawingName: 'this drawing name',
          thisRevisionId: 'thisRevisionId',
        },
      };

      canvasTooltip.set(canvasTooltipInfo);
      fixture.detectChanges();

      expect(component.hoverInfoList).toBeArrayOfSize(0);
    });

    it('should set secondary multi-drawing link hover info when intermediary point exists', () => {
      const threeDrawings = [
        { id: 'drawingId1', name: 'drawing name 1' },
        { id: 'drawingId2', name: 'drawing name 2' },
        { id: 'drawingId3', name: 'drawing name 3' },
      ] as Drawing[];
      drawingsApi.allActiveDrawings = signal(threeDrawings);

      const canvasTooltip = signal<CanvasTooltipInfo>(null);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);

      jest.spyOn(annotationsApi, 'annotationGroups').mockReturnValue([
        {
          annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId1' }],
        } as AnnotationGroup,
        {
          annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId1' }],
        },
        {
          annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId2' }],
        } as AnnotationGroup,
        {
          annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId3' }],
        } as AnnotationGroup,
        {
          annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId3' }],
        } as AnnotationGroup,
      ] as AnnotationGroup[]);

      createComponent();

      const multiDrawingLink: MultiDrawingLink = {
        linkRevisionId: 'drawingId1',
        allCounts: [
          {
            revisionId: 'drawingId1',
            groupId: 'groupId1',
            count: 1,
            linkPointId: 'pointId1',
            drawingName: 'drawing name 1',
            length: 1,
            segment: 1,
          },
          {
            revisionId: 'drawingId2',
            groupId: 'groupId2',
            count: 1,
            linkPointId: 'pointId2',
            drawingName: 'drawing name 2',
            length: 1,
            segment: 1,
          },
          {
            revisionId: 'drawingId3',
            groupId: 'groupId3',
            count: 1,
            linkPointId: 'pointId3',
            drawingName: 'drawing name 3',
            length: 1,
            segment: 1,
          },
        ],
        linkDrawingName: 'drawing name',
        linkGroupId: 'groupId',
        linkPointId: 'pointId',
        thisDrawingName: 'drawing name 2',
        thisRevisionId: 'drawingId2',
      };

      const canvasTooltipInfo: CanvasTooltipInfo = {
        coords: new fabric.Point(1, 1),
        display: true,
        groupType: AnnotationGroupType.manualCountTakeoff,
        multiDrawingLink,
      };

      canvasTooltip.set(canvasTooltipInfo);
      fixture.detectChanges();

      expect(component.hoverInfoList).toEqual([
        { linkData: { drawingId: 'drawingId1', groupId: 'groupId' }, title: 'drawing name 1' },
        { linkData: { drawingId: 'drawingId3', groupId: 'groupId3' }, title: 'drawing name 3' },
      ]);
    });

    it('should not set secondary multi-drawing link hover info when currentAnnotationGroup has more than one annotation', () => {
      drawingsApi.allActiveDrawings = signal([
        { id: 'drawingId1', name: 'drawing name 1' },
        { id: 'drawingId2', name: 'drawing name 2' },
        { id: 'drawingId3', name: 'drawing name 3' },
      ] as Drawing[]);

      const canvasTooltip = signal<CanvasTooltipInfo>(null);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);

      jest.spyOn(annotationsApi, 'annotationGroups').mockReturnValue([
        {
          annotations: [
            { groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId2' },
            { groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId2' },
          ],
        } as AnnotationGroup,
      ] as AnnotationGroup[]);

      createComponent();

      const multiDrawingLink: MultiDrawingLink = {
        linkRevisionId: 'drawingId1',
        allCounts: [
          {
            revisionId: 'drawingId1',
            groupId: 'groupId1',
            count: 1,
            linkPointId: 'pointId1',
            drawingName: 'drawing name 1',
            length: 1,
            segment: 1,
          },
          {
            revisionId: 'drawingId2',
            groupId: 'groupId2',
            count: 1,
            linkPointId: 'pointId2',
            drawingName: 'drawing name 2',
            length: 1,
            segment: 1,
          },
          {
            revisionId: 'drawingId3',
            groupId: 'groupId3',
            count: 1,
            linkPointId: 'pointId3',
            drawingName: 'drawing name 3',
            length: 1,
            segment: 1,
          },
        ],
        linkDrawingName: 'drawing name',
        linkGroupId: 'groupId',
        linkPointId: 'pointId',
        thisDrawingName: 'drawing name 2',
        thisRevisionId: 'drawingId2',
      };

      const canvasTooltipInfo: CanvasTooltipInfo = {
        coords: new fabric.Point(1, 1),
        display: true,
        groupType: AnnotationGroupType.manualCountTakeoff,
        multiDrawingLink,
      };

      canvasTooltip.set(canvasTooltipInfo);
      fixture.detectChanges();

      // Only the primary hover info should be present, not the secondary
      expect(component.hoverInfoList).toEqual([
        { linkData: { drawingId: 'drawingId1', groupId: 'groupId' }, title: 'drawing name 1' },
      ]);
    });

    it('should set title to empty string if target drawing name is not available', () => {
      drawingsApi.allActiveDrawings = signal([
        { id: 'drawingId1' },
        { id: 'drawingId2' },
        { id: 'drawingId3' },
      ] as Drawing[]);

      const canvasTooltip = signal<CanvasTooltipInfo>(null);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);

      jest.spyOn(annotationsApi, 'annotationGroups').mockReturnValue([
        {
          annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId1' }],
        } as AnnotationGroup,
        {
          annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId1' }],
        },
        {
          annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId2' }],
        } as AnnotationGroup,
        {
          annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId3' }],
        } as AnnotationGroup,
        {
          annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId3' }],
        } as AnnotationGroup,
      ] as AnnotationGroup[]);

      createComponent();

      const multiDrawingLink: MultiDrawingLink = {
        linkRevisionId: 'drawingId1',
        allCounts: [
          {
            revisionId: 'drawingId1',
            groupId: 'groupId1',
            count: 1,
            linkPointId: 'pointId1',
            drawingName: '',
            length: 1,
            segment: 1,
          },
          {
            revisionId: 'drawingId2',
            groupId: 'groupId2',
            count: 1,
            linkPointId: 'pointId2',
            drawingName: 'drawing name 2',
            length: 1,
            segment: 1,
          },
          {
            revisionId: 'drawingId3',
            groupId: 'groupId3',
            count: 1,
            linkPointId: 'pointId3',
            drawingName: '',
            length: 1,
            segment: 1,
          },
        ],
        linkDrawingName: 'drawing name',
        linkGroupId: 'groupId',
        linkPointId: 'pointId',
        thisDrawingName: 'drawing name 2',
        thisRevisionId: 'drawingId2',
      };

      const canvasTooltipInfo: CanvasTooltipInfo = {
        coords: new fabric.Point(1, 1),
        display: true,
        groupType: AnnotationGroupType.manualCountTakeoff,
        multiDrawingLink,
      };

      canvasTooltip.set(canvasTooltipInfo);
      fixture.detectChanges();

      expect(component.hoverInfoList).toEqual([
        { linkData: { drawingId: 'drawingId1', groupId: 'groupId' }, title: '' },
        { linkData: { drawingId: 'drawingId3', groupId: 'groupId3' }, title: '' },
      ]);
    });

    it('should set linked-view hover info when linked view partner drawing exists', () => {
      drawingsApi.allActiveDrawings = signal([{ id: 'drawingId1', name: 'drawing name 1' }] as Drawing[]);

      const canvasTooltip = signal<CanvasTooltipInfo>(null);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);

      createComponent();

      const canvasTooltipInfo: CanvasTooltipInfo = {
        coords: new fabric.Point(11, 22),
        display: true,
        groupType: AnnotationGroupType.linkedView,
        linkedView: {
          linkedViewPartnerDrawingId: 'drawingId1',
          linkedViewPartnerGroupId: 'groupId1',
          viewport: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          linkedViewUseRadius: false,
        },
      };

      canvasTooltip.set(canvasTooltipInfo);
      fixture.detectChanges();

      expect(component.hoverInfoList).toEqual([
        {
          title: 'drawing name 1',
          linkData: {
            drawingId: 'drawingId1',
            viewport: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          },
        },
      ]);
      expect(component.displayHoverPanel).toBeTruthy();
      expect(component.hoverPanelPosition.left).toBe('11px');
      expect(component.hoverPanelPosition.top).toBe('22px');
    });

    it('should not display panel when linked view partner drawing id is missing', () => {
      drawingsApi.allActiveDrawings = signal([{ id: 'drawingId1', name: 'drawing name 1' }] as Drawing[]);

      const canvasTooltip = signal<CanvasTooltipInfo>(null);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);

      createComponent();

      const canvasTooltipInfo: CanvasTooltipInfo = {
        coords: new fabric.Point(11, 22),
        display: true,
        groupType: AnnotationGroupType.linkedView,
        linkedView: {
          linkedViewPartnerDrawingId: null,
          linkedViewPartnerGroupId: 'groupId1',
          viewport: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          linkedViewUseRadius: false,
        },
      };

      canvasTooltip.set(canvasTooltipInfo);
      fixture.detectChanges();

      expect(component.hoverInfoList).toBeNull();
      expect(component.displayHoverPanel).toBeFalsy();
    });
  });
});
