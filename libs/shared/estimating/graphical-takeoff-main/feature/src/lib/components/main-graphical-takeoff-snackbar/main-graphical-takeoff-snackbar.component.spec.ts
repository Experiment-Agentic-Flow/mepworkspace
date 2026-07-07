import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasTool,
  CanvasToolSource,
  MultiPageRunInfo,
  patternSearchToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule, MockService } from 'ng-mocks';
import { MainGraphicalTakeoffSnackbarComponent } from './main-graphical-takeoff-snackbar.component';

describe('MainGraphicalTakeoffSnackbarComponent', () => {
  let annotationsApi: AnnotationsApi;
  let drawingsApi: DrawingsApi;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;

  beforeEach(async () => {
    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      mergeMode: signal(false),
      splitMode: signal(false),
      isSelectingEndpointOnDrawing: signal(false),
      isCreatingEndpointOnDrawing: signal(false),
      multiPageRunInfo: signal(undefined),
      canvasTool: signal(undefined),
      takeoffInProgress: signal(undefined),
      setMergeMode: jest.fn(),
      setSplitMode: jest.fn(),
      cancelSelectEndpointMode: jest.fn(),
      cancelCreateEndpointOnDrawing: jest.fn(),
      cancelRun: jest.fn(),
    });

    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing: signal(undefined),
    });

    annotationsApi = MockService(AnnotationsApi, {
      selectedAnnotationGroups: signal([]),
    });

    await TestBed.configureTestingModule({
      imports: [
        MainGraphicalTakeoffSnackbarComponent,
        MockModule(SharedUserInterfaceMepSnackbarModule),
        TranslocoTestingModule.forRoot({}),
      ],
      providers: [
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: AnnotationsApi, useValue: annotationsApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  let component: MainGraphicalTakeoffSnackbarComponent;
  let fixture: ComponentFixture<MainGraphicalTakeoffSnackbarComponent>;

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent(): MainGraphicalTakeoffSnackbarComponent {
    fixture = TestBed.createComponent(MainGraphicalTakeoffSnackbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('config', () => {
    it('should return undefined when no conditions are active', () => {
      createComponent();

      expect(component.config()).toBeUndefined();
    });

    describe('mergeMode', () => {
      it('should return annotationMerge config when mergeMode is true', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'mergeMode').mockImplementation(signal(true));
        createComponent();

        const config = component.config();

        expect(config).toBeDefined();
        expect(config.id).toBe('annotationMerge');
        expect(config.type).toBe('snack-info');
        expect(config.onCancel).toBeDefined();
      });

      it('should call setMergeMode(false) when onCancel is triggered', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'mergeMode').mockImplementation(signal(true));
        createComponent();

        component.config().onCancel();

        expect(sharedGraphicalTakeoffApi.setMergeMode).toHaveBeenCalledWith(false);
      });
    });

    describe('splitMode', () => {
      it('should return annotationSplit config when splitMode is true', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'splitMode').mockImplementation(signal(true));
        createComponent();

        const config = component.config();

        expect(config).toBeDefined();
        expect(config.id).toBe('annotationSplit');
        expect(config.type).toBe('snack-info');
        expect(config.onCancel).toBeDefined();
      });

      it('should call setSplitMode(false) when onCancel is triggered', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'splitMode').mockImplementation(signal(true));
        createComponent();

        component.config().onCancel();

        expect(sharedGraphicalTakeoffApi.setSplitMode).toHaveBeenCalledWith(false);
      });
    });

    describe('selectEndpoint', () => {
      it('should return selectEndpoint config when isSelectingEndpointOnDrawing is true', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'isSelectingEndpointOnDrawing').mockImplementation(signal(true));
        createComponent();

        const config = component.config();

        expect(config).toBeDefined();
        expect(config.id).toBe('selectEndpoint');
        expect(config.type).toBe('snack-info');
        expect(config.onCancel).toBeDefined();
      });

      it('should call cancelSelectEndpointMode when onCancel is triggered', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'isSelectingEndpointOnDrawing').mockImplementation(signal(true));
        createComponent();

        component.config().onCancel();

        expect(sharedGraphicalTakeoffApi.cancelSelectEndpointMode).toHaveBeenCalled();
      });
    });

    describe('createEndpointOnDrawing', () => {
      it('should return createEndpointOnDrawing config when isCreatingEndpointOnDrawing is true', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'isCreatingEndpointOnDrawing').mockImplementation(signal(true));
        createComponent();

        const config = component.config();

        expect(config).toBeDefined();
        expect(config.id).toBe('createEndpointOnDrawing');
        expect(config.type).toBe('snack-info');
        expect(config.onCancel).toBeDefined();
      });

      it('should call cancelCreateEndpointOnDrawing when onCancel is triggered', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'isCreatingEndpointOnDrawing').mockImplementation(signal(true));
        createComponent();

        component.config().onCancel();

        expect(sharedGraphicalTakeoffApi.cancelCreateEndpointOnDrawing).toHaveBeenCalled();
      });
    });

    describe('multiPageRun', () => {
      it('should return multiPageRun config with toastContent when selectedDrawing matches revisionId', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo')
          .mockImplementation(signal({ revisionId: 'drawing-1' } as MultiPageRunInfo));
        jest
          .spyOn(drawingsApi, 'selectedDrawing')
          .mockImplementation(signal({ id: 'drawing-1', scaleId: 'some-scale' } as Drawing));
        createComponent();

        const config = component.config();

        expect(config).toBeDefined();
        expect(config.id).toBe('multiPageRun');
        expect(config.type).toBe('snack-info');
      });

      it('should return multiPageRun config with noScale when drawing has no scaleId', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo')
          .mockImplementation(signal({ revisionId: 'drawing-1' } as MultiPageRunInfo));
        jest
          .spyOn(drawingsApi, 'selectedDrawing')
          .mockImplementation(signal({ id: 'drawing-2', scaleId: undefined } as Drawing));
        createComponent();

        const config = component.config();

        expect(config).toBeDefined();
        expect(config.id).toBe('multiPageRun');
      });

      it('should return multiPageRun config with noScale when scaleId is NOT_SET_SCALE_ID', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo')
          .mockImplementation(signal({ revisionId: 'drawing-1' } as MultiPageRunInfo));
        jest
          .spyOn(drawingsApi, 'selectedDrawing')
          .mockImplementation(signal({ id: 'drawing-2', scaleId: NOT_SET_SCALE_ID } as Drawing));
        createComponent();

        const config = component.config();

        expect(config).toBeDefined();
        expect(config.id).toBe('multiPageRun');
      });

      it('should return multiPageRun config with multiPageRunInprogress when drawing differs and has a valid scale', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo')
          .mockImplementation(signal({ revisionId: 'drawing-1' } as MultiPageRunInfo));
        jest
          .spyOn(drawingsApi, 'selectedDrawing')
          .mockImplementation(signal({ id: 'drawing-2', scaleId: 'valid-scale-id' } as Drawing));
        createComponent();

        const config = component.config();

        expect(config).toBeDefined();
        expect(config.id).toBe('multiPageRun');
      });

      it('should call cancelRun(false) when onCancel is triggered', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo')
          .mockImplementation(signal({ revisionId: 'drawing-1' } as MultiPageRunInfo));
        jest
          .spyOn(drawingsApi, 'selectedDrawing')
          .mockImplementation(signal({ id: 'drawing-1', scaleId: 'some-scale' } as Drawing));
        createComponent();

        component.config().onCancel();

        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(false);
      });
    });

    describe('linkedView', () => {
      it('should return linkedView config with firstStepInstructions when step is addingFirstLink', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'canvasTool')
          .mockImplementation(
            signal({ name: AnnotationGroupType.linkedView, currentStep: LinkedViewStep.addingFirstLink })
          );
        createComponent();

        const config = component.config();

        expect(config).toBeDefined();
        expect(config.id).toBe('linkedView');
        expect(config.type).toBe('snack-info');
      });

      it('should return linkedView config with secondStepInstructions when step is not addingFirstLink', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'canvasTool')
          .mockImplementation(
            signal({ name: AnnotationGroupType.linkedView, currentStep: LinkedViewStep.addingSecondLink })
          );
        createComponent();

        const config = component.config();

        expect(config).toBeDefined();
        expect(config.id).toBe('linkedView');
      });

      it('should call cancelRun(false) when onCancel is triggered', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'canvasTool')
          .mockImplementation(
            signal({ name: AnnotationGroupType.linkedView, currentStep: LinkedViewStep.addingFirstLink })
          );
        createComponent();

        component.config().onCancel();

        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(false);
      });
    });

    describe('manageSymbolPoints', () => {
      it('should return manageSymbolPoints config when canvasTool is patternSearch with customSymbolPoint source', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'canvasTool')
          .mockImplementation(signal({ name: patternSearchToolName, source: CanvasToolSource.customSymbolPoint }));
        createComponent();

        const config = component.config();

        expect(config).toBeDefined();
        expect(config.id).toBe('manageSymbolPoints');
        expect(config.type).toBe('snack-info');
      });

      it('should not return manageSymbolPoints config when source is not customSymbolPoint', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'canvasTool')
          .mockImplementation(
            signal({ name: patternSearchToolName, source: CanvasToolSource.autoCountSearch } as CanvasTool)
          );
        createComponent();

        const config = component.config();

        expect(config).toBeUndefined();
      });

      it('should call cancelRun(false) when onCancel is triggered', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'canvasTool')
          .mockImplementation(signal({ name: patternSearchToolName, source: CanvasToolSource.customSymbolPoint }));
        createComponent();

        component.config().onCancel();

        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(false);
      });
    });

    describe('takeoffInProgress', () => {
      it('should return takeoffInProgressSnackbar config when takeoff is in progress with link to estimating', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress')
          .mockImplementation(signal({ isLinkToEstimatingStep: true } as TakeoffInProgress));
        createComponent();

        const config = component.config();

        expect(config).toBeDefined();
        expect(config.id).toBe('takeoffInProgressSnackbar');
        expect(config.type).toBe('snack-info');
      });

      it('should return takeoffInProgressSnackbar config when takeoff is in progress without link to estimating', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress')
          .mockImplementation(signal({ isLinkToEstimatingStep: false } as TakeoffInProgress));
        createComponent();

        const config = component.config();

        expect(config).toBeDefined();
        expect(config.id).toBe('takeoffInProgressSnackbar');
      });

      it('should call cancelRun(false) when onCancel is triggered', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress')
          .mockImplementation(signal({ isLinkToEstimatingStep: true } as TakeoffInProgress));
        createComponent();

        component.config().onCancel();

        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(false);
      });

      it('should return undefined when presentation is "none"', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress')
          .mockImplementation(signal({ isLinkToEstimatingStep: true, presentation: 'none' } as TakeoffInProgress));
        createComponent();

        expect(component.config()).toBeUndefined();
      });
    });

    describe('multipleAnnotationGroupsSelected', () => {
      it('should return multipleAnnotationGroupsSelectedSnackbar config when more than 1 annotation group is selected', () => {
        jest
          .spyOn(annotationsApi, 'selectedAnnotationGroups')
          .mockImplementation(signal([{ id: 'group-1' }, { id: 'group-2' }] as any));
        createComponent();

        const config = component.config();

        expect(config).toBeDefined();
        expect(config.id).toBe('multipleAnnotationGroupsSelectedSnackbar');
        expect(config.type).toBe('snack-info');
        expect(config.content).toContain('2');
      });

      it('should not return config when only 1 annotation group is selected', () => {
        jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal([{ id: 'group-1' }] as any));
        createComponent();

        expect(component.config()).toBeUndefined();
      });

      it('should not have onCancel when multiple annotation groups are selected', () => {
        jest
          .spyOn(annotationsApi, 'selectedAnnotationGroups')
          .mockImplementation(signal([{ id: 'group-1' }, { id: 'group-2' }, { id: 'group-3' }] as any));
        createComponent();

        const config = component.config();

        expect(config.onCancel).toBeUndefined();
      });
    });

    describe('priority order', () => {
      it('should prioritize mergeMode over splitMode', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'mergeMode').mockImplementation(signal(true));
        jest.spyOn(sharedGraphicalTakeoffApi, 'splitMode').mockImplementation(signal(true));
        createComponent();

        expect(component.config().id).toBe('annotationMerge');
      });

      it('should prioritize splitMode over selectEndpoint', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'splitMode').mockImplementation(signal(true));
        jest.spyOn(sharedGraphicalTakeoffApi, 'isSelectingEndpointOnDrawing').mockImplementation(signal(true));
        createComponent();

        expect(component.config().id).toBe('annotationSplit');
      });

      it('should prioritize selectEndpoint over createEndpointOnDrawing', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'isSelectingEndpointOnDrawing').mockImplementation(signal(true));
        jest.spyOn(sharedGraphicalTakeoffApi, 'isCreatingEndpointOnDrawing').mockImplementation(signal(true));
        createComponent();

        expect(component.config().id).toBe('selectEndpoint');
      });

      it('should prioritize createEndpointOnDrawing over multiPageRun', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'isCreatingEndpointOnDrawing').mockImplementation(signal(true));
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo')
          .mockImplementation(signal({ revisionId: 'drawing-1' } as MultiPageRunInfo));
        jest
          .spyOn(drawingsApi, 'selectedDrawing')
          .mockImplementation(signal({ id: 'drawing-1', scaleId: 'some-scale' } as Drawing));
        createComponent();

        expect(component.config().id).toBe('createEndpointOnDrawing');
      });

      it('should prioritize multiPageRun over canvasTool linkedView', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo')
          .mockImplementation(signal({ revisionId: 'drawing-1' } as MultiPageRunInfo));
        jest
          .spyOn(drawingsApi, 'selectedDrawing')
          .mockImplementation(signal({ id: 'drawing-1', scaleId: 'some-scale' } as Drawing));
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'canvasTool')
          .mockImplementation(
            signal({ name: AnnotationGroupType.linkedView, currentStep: LinkedViewStep.addingFirstLink })
          );
        createComponent();

        expect(component.config().id).toBe('multiPageRun');
      });

      it('should prioritize takeoffInProgress over multipleAnnotationGroupsSelected', () => {
        jest
          .spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress')
          .mockImplementation(signal({ isLinkToEstimatingStep: false } as TakeoffInProgress));
        jest
          .spyOn(annotationsApi, 'selectedAnnotationGroups')
          .mockImplementation(signal([{ id: 'group-1' }, { id: 'group-2' }] as AnnotationGroup[]));
        createComponent();

        expect(component.config().id).toBe('takeoffInProgressSnackbar');
      });
    });
  });
});
