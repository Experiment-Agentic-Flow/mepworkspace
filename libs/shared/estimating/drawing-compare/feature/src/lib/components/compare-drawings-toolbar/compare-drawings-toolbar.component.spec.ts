import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { CompareDrawingsToolbarComponent } from './compare-drawings-toolbar.component';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

describe('CompareDrawingsToolbarComponent', () => {
  let component: CompareDrawingsToolbarComponent;
  let fixture: ComponentFixture<CompareDrawingsToolbarComponent>;

  let annotationsFacade = MockService(AnnotationsFacade, {
    isAutoAlignComplete$: of(false),
  });

  let licenseFacadeStub = {
    featureFlagData$: of({TruEst_LC_DrawingVersioning: true})
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [CompareDrawingsToolbarComponent],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

  it('should activate manual align mode on click of manual align button', () => {
    jest.spyOn(component.activateManualAlignMode, 'emit');
    component.beginManualAlignment();
    expect(component.activateManualAlignMode.emit).toHaveBeenCalled();
  });

  it('should emit manualAlignNext event when Next button clicked while in manual align mode', () => {
    jest.spyOn(component.manualAlignNext, 'emit');
    component.onManualAlignNext();
    expect(component.manualAlignNext.emit).toHaveBeenCalled();
  });

  it('should NOT show the left-hand drawing 1 name when not manually aligning', () => {
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = false;
    component.manualAlignStep = ManualAlignStep.step1;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#drawing1Div'));
    expect(element).toBeFalsy();
  });

  it('should NOT show the left-hand drawing 2 name when not manually aligning', () => {
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = false;
    component.manualAlignStep = ManualAlignStep.step2;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#drawing2Div'));
    expect(element).toBeFalsy();
  });

  it('should show the left-hand drawing 1 name when on manual align step 1', () => {
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = true;
    component.manualAlignStep = ManualAlignStep.step1;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#drawing1Div'));
    expect(element).toBeTruthy();
  });

  it('should show the left-hand drawing 2 name when on manual align step 2', () => {
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = true;
    component.manualAlignStep = ManualAlignStep.step2;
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
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.originalDrawingName = 'Test Text';
      component.revisedDrawingName = 'Test Text';

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayDrawingNamesText'));
      expect(element).toBeTruthy();
    });

    it('should not show the text on the left side of the screen if in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;
      component.originalDrawingName = 'Test Text';
      component.revisedDrawingName = 'Test Text';

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayDrawingNamesText'));
      expect(element).toBeFalsy();
    });
  });

  describe('manualAlignButton', () => {
    const testCases: { isInManualAlignMode: boolean, isInRealignMode: boolean, result: boolean}[] = [
      { isInManualAlignMode: false, isInRealignMode: true, result: false },
      { isInManualAlignMode: false, isInRealignMode: false, result: true },
      { isInManualAlignMode: true, isInRealignMode: false, result: false },
      { isInManualAlignMode: true, isInRealignMode: true, result: false },
    ];

    testCases.forEach((testCase) => {
      it('should show the manualAlignButton button', () => {
        const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
        const component = fixture.componentInstance;
        component.isInManualAlignMode = testCase.isInManualAlignMode;
        component.isInRealignMode = testCase.isInRealignMode;

        fixture.detectChanges();

        const element = fixture.debugElement.query(By.css('#manualAlignButton'));
        expect(!!element).toBe(testCase.result);
      });
    });
  });

  describe('saveOverlayButton', () => {
    const testCases: { isInManualAlignMode: boolean, isInRealignMode: boolean, result: boolean}[] = [
      { isInManualAlignMode: false, isInRealignMode: true, result: false },
      { isInManualAlignMode: false, isInRealignMode: false, result: true },
      { isInManualAlignMode: true, isInRealignMode: false, result: false },
      { isInManualAlignMode: true, isInRealignMode: true, result: false },
    ];

    testCases.forEach((testCase) => {
      it('should show the saveOverlayButton button', () => {
        const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
        const component = fixture.componentInstance;
        component.isInManualAlignMode = testCase.isInManualAlignMode;
        component.isInRealignMode = testCase.isInRealignMode;

        fixture.detectChanges();

        const element = fixture.debugElement.query(By.css('#saveOverlayButton'));
        expect(!!element).toBe(testCase.result);
      });
    });
  });

  describe('copyAllAnnotationsButton', () => {
    const testCases: { isInManualAlignMode: boolean, isInRealignMode: boolean, canCopyAllAnnotations: boolean, result: boolean}[] = [
      { isInManualAlignMode: false, isInRealignMode: false, canCopyAllAnnotations: false, result: false },
      { isInManualAlignMode: false, isInRealignMode: false, canCopyAllAnnotations: true, result: true },
      { isInManualAlignMode: true, isInRealignMode: false, canCopyAllAnnotations: false, result: false },
      { isInManualAlignMode: true, isInRealignMode: false, canCopyAllAnnotations: true, result: false },
      { isInManualAlignMode: false, isInRealignMode: true, canCopyAllAnnotations: false, result: false },
      { isInManualAlignMode: false, isInRealignMode: true, canCopyAllAnnotations: true, result: false },
      { isInManualAlignMode: true, isInRealignMode: true, canCopyAllAnnotations: false, result: false },
      { isInManualAlignMode: true, isInRealignMode: true, canCopyAllAnnotations: true, result: false },
    ];

    testCases.forEach((testCase) => {
      it('should show the copyAllAnnotationsButton button', () => {
        const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
        const component = fixture.componentInstance;
        component.isInManualAlignMode = testCase.isInManualAlignMode;
        component.isInRealignMode = testCase.isInRealignMode;
        component.canCopyAllAnnotations = testCase.canCopyAllAnnotations;

        fixture.detectChanges();

        const element = fixture.debugElement.query(By.css('#copyAllAnnotationsButton'));
        expect(!!element).toBe(testCase.result);
      });
    });
  });

  describe('saveOverlayButtonIsPrimary', () => {
    const testCases: { isInManualAlignMode: boolean, canCopyAllAnnotations: boolean, result: boolean}[] = [
      { isInManualAlignMode: false, canCopyAllAnnotations: false, result: true },
      { isInManualAlignMode: false, canCopyAllAnnotations: true, result: false },
      { isInManualAlignMode: true, canCopyAllAnnotations: false, result: false },
      { isInManualAlignMode: true, canCopyAllAnnotations: true, result: false },
    ];

    testCases.forEach((testCase) => {
      it('should set saveOverlayButtonIsPrimary', () => {
        const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
        const component = fixture.componentInstance;
        component.isInManualAlignMode = testCase.isInManualAlignMode;
        component.canCopyAllAnnotations = testCase.canCopyAllAnnotations;
        expect(component.saveOverlayButtonIsPrimary).toBe(testCase.result);
      });
    });
  });

  describe('copyAllAnnotationsButton', () => {
    it('should show the copy new annotations to new version text if feature flag for drawing versioning is enabled', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.canCopyAllAnnotations = true;
      component.featureDrawingVersioningEnabled$ = of(true);

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#copyAllAnnotationsButton'));
      expect(element.nativeElement.textContent.trim()).toEqual('sharedDrawingCompareFeature.compareDrawingsToolbar.copyAnnotationsToNewVersionButton');
    });

    it('should show the copy all annotations text if feature flag for drawing versioning is not enabled', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.canCopyAllAnnotations = true;
      component.featureDrawingVersioningEnabled$ = of(false);
      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#copyAllAnnotationsButton'));
      expect(element.nativeElement.textContent.trim()).toEqual('sharedDrawingCompareFeature.compareDrawingsToolbar.copyAllAnnotationsButton');
    });
  });

  describe('realignDrawingsButton', () => {
    const testCases: { isInManualAlignMode: boolean, isInRealignMode: boolean, result: boolean}[] = [
      { isInManualAlignMode: false, isInRealignMode: true, result: true },
      { isInManualAlignMode: false, isInRealignMode: false, result: false },
      { isInManualAlignMode: true, isInRealignMode: false, result: false },
      { isInManualAlignMode: true, isInRealignMode: true, result: false },
    ];

    testCases.forEach((testCase) => {
      it('should show the realignDrawingsButton button', () => {
        const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
        const component = fixture.componentInstance;
        component.isInManualAlignMode = testCase.isInManualAlignMode;
        component.isInRealignMode = testCase.isInRealignMode;

        fixture.detectChanges();

        const element = fixture.debugElement.query(By.css('#realignDrawingsButton'));
        expect(!!element).toBe(testCase.result);
      });
    });
  });
});
