import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { CompareDrawingsToolbarComponent } from './compare-drawings-toolbar.component';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingCompareFacade } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { DrawingFullNamePipe } from '@hcworkspace/shared/estimating/drawings/ui';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('CompareDrawingsToolbarComponent', () => {
  let component: CompareDrawingsToolbarComponent;
  let fixture: ComponentFixture<CompareDrawingsToolbarComponent>;
  let drawingCompareFacade: DrawingCompareFacade;
  let featureFlagsApi: FeatureFlagsApi;

  drawingCompareFacade = MockService(DrawingCompareFacade, {
    activeContext: signal({ type: DrawingCompareContextType.None }),
    drawingCompareConfig: signal<DrawingCompareConfig>({
      originalDrawing: {id: 'id'} as Drawing,
      revisedDrawing: {id: 'id2'} as Drawing,
      realignMode: false
    }),
    closeContext: jest.fn(),
    manualAlignStep1: jest.fn(),
    manualAlignStep2: jest.fn(),
    startManualAlignment: jest.fn(),
    isAutoAlignComplete$: of(false),
  });

  featureFlagsApi = MockService(FeatureFlagsApi, { getFlagStatus: () => signal(false) });
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              sharedDrawingCompareFeature: {
                compareDrawingsToolbar: {
                  versusAbbreviation: 'vs'
                }
              }
            }
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        DrawingFullNamePipe
      ],
      declarations: [CompareDrawingsToolbarComponent],
      providers: [
        { provide: DrawingCompareFacade, useValue: drawingCompareFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should use drawingFullName pipe in saveOverlayDrawingNamesText div', () => {
    const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);

    const drawingCompareConfig = {
      originalDrawing: {
        id: 'id1',
        name: 'Original Drawing',
        numberText: 'A-101',
        imagePath: '',
        pngPath: 'PNG_Path_Original'
      } as Drawing,
      revisedDrawing: {
        id: 'id2',
        name: 'Revised Drawing',
        numberText: 'A-102',
        imagePath: '',
        pngPath: 'PNG_Path_Revised'
      } as Drawing,
      realignMode: false
    };

    drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);

    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = false;

    fixture.detectChanges();

    const saveOverlayDiv = fixture.debugElement.query(By.css('#saveOverlayDrawingNamesText'));
    expect(saveOverlayDiv).toBeTruthy();

    const originalDrawingLabel = saveOverlayDiv.children[0];
    const revisedDrawingLabel = saveOverlayDiv.children[2];

    expect(originalDrawingLabel.nativeElement.textContent.trim()).toBe('A-101 - Original Drawing');
    expect(revisedDrawingLabel.nativeElement.textContent.trim()).toBe('A-102 - Revised Drawing');
  });

  describe('onCancel()', () => {
    it('should cancel drawing compare if not performing manual alignment', () => {
      jest.spyOn(component.cancelDrawingCompareMode, 'emit');
      component.isInManualAlignMode = false;
      component.onCancel();
      expect(component.cancelDrawingCompareMode.emit).toHaveBeenCalled();
    });

    it('should cancel manual alignment mode if performing manual alignment', () => {
      jest.spyOn(component.manualAlignCancel, 'emit');
      component.isInManualAlignMode = true;
      component.onCancel();
      expect(component.manualAlignCancel.emit).toHaveBeenCalled();
    });
  });

  describe('beginManualAlignment()', () => {
    it('should call manualAlignStep1 when the feature flag is disabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));
      const localFixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const localComponent = localFixture.componentInstance;
      jest.spyOn(drawingCompareFacade, 'manualAlignStep1');
      localComponent.beginManualAlignment();
      expect(drawingCompareFacade.manualAlignStep1).toHaveBeenCalled();
      expect(drawingCompareFacade.startManualAlignment).not.toHaveBeenCalled();
    });

    it('should call startManualAlignment when the feature flag is enabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      const localFixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const localComponent = localFixture.componentInstance;
      jest.spyOn(drawingCompareFacade, 'startManualAlignment');
      (drawingCompareFacade.manualAlignStep1 as jest.Mock).mockReset();
      localComponent.beginManualAlignment();
      expect(drawingCompareFacade.startManualAlignment).toHaveBeenCalled();
      expect(drawingCompareFacade.manualAlignStep1).not.toHaveBeenCalled();
    });
  });

  describe('onManualAlignDoneClicked()', () => {
    it('should emit manualAlignComplete', () => {
      jest.spyOn(component.manualAlignComplete, 'emit');
      component.onManualAlignDoneClicked();
      expect(component.manualAlignComplete.emit).toHaveBeenCalled();
    });
  });

  it('should activate manualAlignStep2 when Next button clicked while in manual align step 1', () => {
    drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep1 });
    jest.spyOn(drawingCompareFacade, 'manualAlignStep2');
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.onManualAlignNext();

    expect(drawingCompareFacade.manualAlignStep2).toHaveBeenCalled();
  });

  it('should activate close context when Next button clicked while in manual align step 2', () => {
    drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep2 });
    jest.spyOn(drawingCompareFacade, 'closeContext');
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.onManualAlignNext();

    expect(drawingCompareFacade.closeContext).toHaveBeenCalled();
  });

  it('should NOT show the left-hand drawing 1 name when not manually aligning', () => {
    drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep2 });
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;


    component.isInManualAlignMode = false;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#drawing1Div'));
    expect(element).toBeFalsy();
  });

  it('should NOT show the left-hand drawing 2 name when not manually aligning', () => {
    drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep1 });
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = false;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#drawing2Div'));
    expect(element).toBeFalsy();
  });

  it('should show the left-hand drawing 1 name when on manual align step 1', () => {
    drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep1 });
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = true;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#drawing1Div'));
    expect(element).toBeTruthy();
  });

  it('should show the left-hand drawing 2 name when on manual align step 2', () => {
    drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep2 });
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = true;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#drawing2Div'));
    expect(element).toBeTruthy();
  });

  describe('onExit', () => {
    it('should emit cancelDrawingCompareMode', () => {
      jest.spyOn(component.cancelDrawingCompareMode, 'emit');

      component.onExit();

      expect(component.cancelDrawingCompareMode.emit).toHaveBeenCalled();
    });
  });

  describe('onSaveOverlay', () => {
    it('should emit saveOverlay', () => {
      jest.spyOn(component.saveOverlay, 'emit');

      component.onSaveOverlay();

      expect(component.saveOverlay.emit).toHaveBeenCalled();
    });
  });

  describe('onRealignDrawingOverlay', () => {
    it('should emit realignDrawingOverlay', () => {
      jest.spyOn(component.realignDrawingOverlay, 'emit');

      component.onRealignDrawingOverlay();

      expect(component.realignDrawingOverlay.emit).toHaveBeenCalled();
    });
  });

  describe('onCopyAllAnnotations', () => {
    it('should emit copyAllAnnotations', () => {
      jest.spyOn(component.copyAllAnnotations, 'emit');
      component.onCopyAllAnnotations();
      expect(component.copyAllAnnotations.emit).toHaveBeenCalled();
    });
  });

  describe('cancel Button', () => {
    it('should not show the cancel button if not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#cancelButton'));
      expect(element).toBeFalsy();
    });

    it('should show the cancel button if in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#cancelButton'));
      expect(element).toBeTruthy();
    });
  });

  describe('exit Button', () => {
    it('should show the exit button if not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#exitButton'));
      expect(element).toBeTruthy();
    });

    it('should not show the exit button if in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#exitButton'));
      expect(element).toBeFalsy();
    });
  });

  describe('save overlay drawing names text', () => {
    it('should show the text on the left side of the screen if not in manual align mode', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      const drawingCompareConfig = <any>{
        originalDrawing: {
          id: '123456',
          name: 'Test Text',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          imagePath: '',
          pngPath: 'PNG_Path_Original',
        },
        revisedDrawing: {
          id: '5779877',
          name: 'Test Text',
          imagePath: '',
          pngPath: 'PNG_Path_Revised',
        },
      };
      drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);

      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayDrawingNamesText'));
      expect(element).toBeTruthy();
    });

    it('should not show the text on the left side of the screen if in manual align mode', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      const drawingCompareConfig = <any>{
        originalDrawing: {
          id: '123456',
          name: 'Test Text',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          imagePath: '',
          pngPath: 'PNG_Path_Original',
        },
        revisedDrawing: {
          id: '5779877',
          name: 'Test Text',
          imagePath: '',
          pngPath: 'PNG_Path_Revised',
        },
      };
      drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayDrawingNamesText'));
      expect(element).toBeFalsy();
    });
  });

  describe('manualAlignButton', () => {
    const testCases: { isInManualAlignMode: boolean; result: boolean }[] = [
      { isInManualAlignMode: false, result: true },
      { isInManualAlignMode: true, result: false },
    ];

    testCases.forEach((testCase) => {
      it('should show the manualAlignButton button', () => {
        const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
        const component = fixture.componentInstance;
        component.isInManualAlignMode = testCase.isInManualAlignMode;

        fixture.detectChanges();

        const element = fixture.debugElement.query(By.css('#manualAlignButton'));
        expect(!!element).toBe(testCase.result);
      });
    });
  });

  describe('saveOverlayButton', () => {
    const testCases: { isInManualAlignMode: boolean; realignMode: boolean; result: boolean }[] = [
      { isInManualAlignMode: false, realignMode: true, result: false },
      { isInManualAlignMode: false, realignMode: false, result: true },
      { isInManualAlignMode: true, realignMode: false, result: false },
      { isInManualAlignMode: true, realignMode: true, result: false },
    ];

    testCases.forEach((testCase) => {
      it('should show the saveOverlayButton button', () => {
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        const drawingCompareConfig = <any>{
          originalDrawing: {
            id: '123456',
            name: 'Test Text',
          },
          revisedDrawing: {
            id: '5779877',
            name: 'Test Text',
          },
          realignMode: testCase.realignMode
        };
        drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);
        const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
        const component = fixture.componentInstance;
        component.isInManualAlignMode = testCase.isInManualAlignMode;

        fixture.detectChanges();

        const element = fixture.debugElement.query(By.css('#saveOverlayButton'));
        expect(!!element).toBe(testCase.result);
      });
    });
  });

  describe('copyAllAnnotationsButton', () => {
    const testCases: {
      isInManualAlignMode: boolean;
      realignMode: boolean;
      canCopyAllAnnotations: boolean;
      result: boolean;
    }[] = [
      { isInManualAlignMode: false, realignMode: false, canCopyAllAnnotations: false, result: false },
      { isInManualAlignMode: false, realignMode: false, canCopyAllAnnotations: true, result: true },
      { isInManualAlignMode: true, realignMode: false, canCopyAllAnnotations: false, result: false },
      { isInManualAlignMode: true, realignMode: false, canCopyAllAnnotations: true, result: false },
      { isInManualAlignMode: false, realignMode: true, canCopyAllAnnotations: false, result: false },
      { isInManualAlignMode: false, realignMode: true, canCopyAllAnnotations: true, result: false },
      { isInManualAlignMode: true, realignMode: true, canCopyAllAnnotations: false, result: false },
      { isInManualAlignMode: true, realignMode: true, canCopyAllAnnotations: true, result: false },
    ];

    testCases.forEach((testCase) => {
      it('should show the copyAllAnnotationsButton button', () => {
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        const drawingCompareConfig = <any>{
          originalDrawing: {
            id: '123456',
            name: 'Test Text',
          },
          revisedDrawing: {
            id: '5779877',
            name: 'Test Text',
          },
          realignMode: testCase.realignMode
        };
        drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);
        const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
        const component = fixture.componentInstance;
        component.isInManualAlignMode = testCase.isInManualAlignMode;
        component.canCopyAllAnnotations = testCase.canCopyAllAnnotations;

        fixture.detectChanges();

        const element = fixture.debugElement.query(By.css('#copyAllAnnotationsButton'));
        expect(!!element).toBe(testCase.result);
      });
    });
  });

  describe('saveOverlayButtonIsPrimary', () => {
    const testCases: {
      isInManualAlignMode: boolean;
      canCopyAllAnnotations: boolean;
      result: boolean
    }[] = [
      { isInManualAlignMode: false, canCopyAllAnnotations: false, result: true },
      { isInManualAlignMode: false, canCopyAllAnnotations: true, result: false },
      { isInManualAlignMode: true, canCopyAllAnnotations: false, result: false },
      { isInManualAlignMode: true, canCopyAllAnnotations: true, result: false },
    ];

    testCases.forEach((testCase) => {
      it('should set saveOverlayButtonIsPrimary', () => {
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        const drawingCompareConfig = <any>{
          originalDrawing: {
            id: '123456',
            name: 'Test Text',
          },
          revisedDrawing: {
            id: '5779877',
            name: 'Test Text',
          },
        };
        drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);
        const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
        const component = fixture.componentInstance;
        component.isInManualAlignMode = testCase.isInManualAlignMode;
        component.canCopyAllAnnotations = testCase.canCopyAllAnnotations;
        expect(component.saveOverlayButtonIsPrimary).toBe(testCase.result);
      });
    });
  });

  describe('copyAllAnnotationsButton', () => {
    it('should show the copy new annotations to new version text', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.canCopyAllAnnotations = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#copyAllAnnotationsButton'));
      expect(element.nativeElement.textContent.trim()).toEqual(
        'sharedDrawingCompareFeature.compareDrawingsToolbar.copyAnnotationsToNewVersionButton'
      );
    });
  });

  describe('realignDrawingsButton', () => {
    const testCases: { isInManualAlignMode: boolean; realignMode: boolean; result: boolean }[] = [
      { isInManualAlignMode: false, realignMode: true, result: true },
      { isInManualAlignMode: false, realignMode: false, result: false },
      { isInManualAlignMode: true, realignMode: false, result: false },
      { isInManualAlignMode: true, realignMode: true, result: false },
    ];

    testCases.forEach((testCase) => {
      it('should show the realignDrawingsButton button', () => {
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        const drawingCompareConfig = <any>{
          originalDrawing: {
            id: '123456',
            name: 'Test Text',
          },
          revisedDrawing: {
            id: '5779877',
            name: 'Test Text',
          },
          realignMode: testCase.realignMode
        };
        drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);
        const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
        const component = fixture.componentInstance;
        component.isInManualAlignMode = testCase.isInManualAlignMode;

        fixture.detectChanges();

        const element = fixture.debugElement.query(By.css('#realignDrawingsButton'));
        expect(!!element).toBe(testCase.result);
      });
    });

    it('should not show realignDrawingsButton when newManualDrawingAlignmentEnabled is true, even when conditions otherwise met', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal(<any>{
        originalDrawing: { id: '123456', name: 'Test Text' },
        revisedDrawing: { id: '5779877', name: 'Test Text' },
        realignMode: true,
      });
      const localFixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      localFixture.componentInstance.isInManualAlignMode = false;
      localFixture.detectChanges();

      expect(localFixture.debugElement.query(By.css('#realignDrawingsButton'))).toBeNull();
    });

    it('should show realignDrawingsButton when newManualDrawingAlignmentEnabled is false and conditions are met', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal(<any>{
        originalDrawing: { id: '123456', name: 'Test Text' },
        revisedDrawing: { id: '5779877', name: 'Test Text' },
        realignMode: true,
      });
      const localFixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      localFixture.componentInstance.isInManualAlignMode = false;
      localFixture.detectChanges();

      expect(localFixture.debugElement.query(By.css('#realignDrawingsButton'))).not.toBeNull();
    });
  });

  describe('manual align label', () => {
    it('should not render the manual align label when not in manual align mode', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      const localFixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      localFixture.componentInstance.isInManualAlignMode = false;
      localFixture.detectChanges();
      expect(localFixture.debugElement.query(By.css('#manualAlignLabel'))).toBeNull();
    });

    it('should not render the manual align label when in manual align mode but feature flag is disabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));
      const localFixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      localFixture.componentInstance.isInManualAlignMode = true;
      localFixture.detectChanges();
      expect(localFixture.debugElement.query(By.css('#manualAlignLabel'))).toBeNull();
    });

    it('should render the manual align label when in manual align mode and feature flag is enabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      const localFixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      localFixture.componentInstance.isInManualAlignMode = true;
      localFixture.detectChanges();
      expect(localFixture.debugElement.query(By.css('#manualAlignLabel'))).not.toBeNull();
    });
  });

  describe('nextButton', () => {
    it('should not render when not in manual align mode', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));
      const localFixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      localFixture.componentInstance.isInManualAlignMode = false;
      localFixture.detectChanges();
      expect(localFixture.debugElement.query(By.css('#nextButton'))).toBeNull();
    });

    it('should not render when in manual align mode and feature flag is enabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      const localFixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      localFixture.componentInstance.isInManualAlignMode = true;
      localFixture.detectChanges();
      expect(localFixture.debugElement.query(By.css('#nextButton'))).toBeNull();
    });

    it('should render when in manual align mode and feature flag is disabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));
      const localFixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      localFixture.componentInstance.isInManualAlignMode = true;
      localFixture.detectChanges();
      expect(localFixture.debugElement.query(By.css('#nextButton'))).not.toBeNull();
    });
  });

  describe('doneButton', () => {
    it('should not render when not in manual align mode', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      const localFixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      localFixture.componentInstance.isInManualAlignMode = false;
      localFixture.detectChanges();
      expect(localFixture.debugElement.query(By.css('#doneButton'))).toBeNull();
    });

    it('should not render when in manual align mode and feature flag is disabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));
      const localFixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      localFixture.componentInstance.isInManualAlignMode = true;
      localFixture.detectChanges();
      expect(localFixture.debugElement.query(By.css('#doneButton'))).toBeNull();
    });

    it('should render when in manual align mode and feature flag is enabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      const localFixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      localFixture.componentInstance.isInManualAlignMode = true;
      localFixture.detectChanges();
      expect(localFixture.debugElement.query(By.css('#doneButton'))).not.toBeNull();
    });
  });
});
