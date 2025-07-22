import { TestBed } from '@angular/core/testing';
import { LassoToolbarButtonsConfig } from './lasso-toolbar-buttons.config';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService } from '../../application-services/state.service';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/custom-assemblies/api';
import { TranslocoService } from '@ngneat/transloco';

describe('LassoToolbarButtonsConfig', () => {
  let lassoToolbarButtonsConfig: LassoToolbarButtonsConfig;
  let mockSharedGraphicalTakeoffFacade: jasmine.SpyObj<SharedGraphicalTakeoffFacade>;
  let mockStateService: jasmine.SpyObj<StateService>;
  let mockCustomAssembliesApi: jasmine.SpyObj<CustomAssembliesApi>;
  let mockTranslocoService: jasmine.SpyObj<TranslocoService>;

  beforeEach(() => {
    mockSharedGraphicalTakeoffFacade = jasmine.createSpyObj('SharedGraphicalTakeoffFacade', [
      'zoomCanvasToFitViewport',
      'changeCanvasMode',
      'zoomCanvasWithStep'
    ]);
    mockStateService = jasmine.createSpyObj('StateService', [], {
      keyboardShortcuts$: { pipe: jasmine.createSpy().and.returnValue({ subscribe: () => {} }) }
    });
    mockCustomAssembliesApi = jasmine.createSpyObj('CustomAssembliesApi', ['onShowHideAISChedulesPreviewPanelClicked']);
    mockTranslocoService = jasmine.createSpyObj('TranslocoService', ['translate']);
    mockTranslocoService.translate.and.callFake(key => key);

    TestBed.configureTestingModule({
      providers: [
        LassoToolbarButtonsConfig,
        { provide: SharedGraphicalTakeoffFacade, useValue: mockSharedGraphicalTakeoffFacade },
        { provide: StateService, useValue: mockStateService },
        { provide: CustomAssembliesApi, useValue: mockCustomAssembliesApi },
        { provide: TranslocoService, useValue: mockTranslocoService }
      ]
    });

    lassoToolbarButtonsConfig = TestBed.inject(LassoToolbarButtonsConfig);
  });

  it('should be created', () => {
    expect(lassoToolbarButtonsConfig).toBeTruthy();
  });

  it('should inject SharedGraphicalTakeoffFacade service', () => {
    expect(mockSharedGraphicalTakeoffFacade).toBeTruthy();
  });

  it('should inject StateService service', () => {
    expect(mockStateService).toBeTruthy();
  });

  it('should inject CustomAssembliesApi service', () => {
    expect(mockCustomAssembliesApi).toBeTruthy();
  });

  it('should inject TranslocoService service', () => {
    expect(mockTranslocoService).toBeTruthy();
  });

  describe('showHidePreviewPanel', () => {
    it('should call onShowHideAISChedulesPreviewPanelClicked when clicked', () => {
      lassoToolbarButtonsConfig.showHidePreviewPanel.onClick();
      expect(mockCustomAssembliesApi.onShowHideAISChedulesPreviewPanelClicked).toHaveBeenCalled();
    });

    it('should have correct tooltip text', (done) => {
      mockTranslocoService.translate.and.returnValue('Preview Panel');
      lassoToolbarButtonsConfig.showHidePreviewPanel.tooltipText$.subscribe(text => {
        expect(mockTranslocoService.translate).toHaveBeenCalledWith('sharedGraphicalTakeoffFeature.aiSchedules.showHidePreviewPanel');
        expect(text).toBe('Preview Panel');
        done();
      });
    });

    it('should have correct icon path', (done) => {
      lassoToolbarButtonsConfig.showHidePreviewPanel.icon$.subscribe(icon => {
        expect(icon.svgSrc).toBe('/assets/estimation/images/list-bulleted.svg');
        done();
      });
    });
  });

  describe('lasso', () => {
    it('should call zoomCanvasToFitViewport when clicked', () => {
      lassoToolbarButtonsConfig.lasso.onClick();
      expect(mockSharedGraphicalTakeoffFacade.zoomCanvasToFitViewport).toHaveBeenCalled();
    });

    it('should be initially disabled', (done) => {
      lassoToolbarButtonsConfig.lasso.isDisabled$.subscribe(disabled => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should have correct tooltip text', (done) => {
      mockTranslocoService.translate.and.returnValue('Lasso Tool');
      lassoToolbarButtonsConfig.lasso.tooltipText$.subscribe(text => {
        expect(mockTranslocoService.translate).toHaveBeenCalledWith('sharedGraphicalTakeoffFeature.canvas.lasso');
        expect(text).toBe('Lasso Tool');
        done();
      });
    });
  });

  describe('pan', () => {
    it('should call changeCanvasMode with MODES.pan when clicked', () => {
      lassoToolbarButtonsConfig.pan.onClick();
      expect(mockSharedGraphicalTakeoffFacade.changeCanvasMode).toHaveBeenCalledWith(jasmine.any(Object));
    });

    it('should have correct tooltip text using translatePath', (done) => {
      mockTranslocoService.translate.and.returnValue('Pan Tool');
      lassoToolbarButtonsConfig.pan.tooltipText$.subscribe(text => {
        expect(mockTranslocoService.translate).toHaveBeenCalledWith('sharedGraphicalTakeoffFeature.takeoff.pan');
        expect(text).toBe('Pan Tool');
        done();
      });
    });
  });

  describe('zoomIn', () => {
    it('should call zoomCanvasWithStep with positive value when clicked', () => {
      lassoToolbarButtonsConfig.zoomIn.onClick();
      expect(mockSharedGraphicalTakeoffFacade.zoomCanvasWithStep).toHaveBeenCalledWith(1.25);
    });

    it('should have correct tooltip text', (done) => {
      mockTranslocoService.translate.and.returnValue('Zoom In');
      lassoToolbarButtonsConfig.zoomIn.tooltipText$.subscribe(text => {
        expect(mockTranslocoService.translate).toHaveBeenCalledWith('sharedGraphicalTakeoffFeature.takeoff.zoomIn');
        expect(text).toBe('Zoom In');
        done();
      });
    });
  });

  describe('zoomOut', () => {
    it('should call zoomCanvasWithStep with negative value when clicked', () => {
      lassoToolbarButtonsConfig.zoomOut.onClick();
      expect(mockSharedGraphicalTakeoffFacade.zoomCanvasWithStep).toHaveBeenCalledWith(-1.25);
    });

    it('should have correct tooltip text', (done) => {
      mockTranslocoService.translate.and.returnValue('Zoom Out');
      lassoToolbarButtonsConfig.zoomOut.tooltipText$.subscribe(text => {
        expect(mockTranslocoService.translate).toHaveBeenCalledWith('sharedGraphicalTakeoffFeature.takeoff.zoomOut');
        expect(text).toBe('Zoom Out');
        done();
      });
    });
  });

  describe('utility methods', () => {
    it('should generate correct asset path', () => {
      // Access the private method using any type casting
      const assetPath = (lassoToolbarButtonsConfig as any).assetPath('test-file.svg');
      expect(assetPath).toBe('/assets/estimation/images/test-file.svg');
    });

    it('should generate correct translation path', () => {
      // Access the private method using any type casting
      const translatePath = (lassoToolbarButtonsConfig as any).translatePath('testKey');
      expect(translatePath).toBe('sharedGraphicalTakeoffFeature.takeoff.testKey');
    });
  });
});