import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { CompareDrawingsToolbarComponent } from './compare-drawings-toolbar.component';

describe('CompareDrawingsToolbarComponent', () => {
  let component: CompareDrawingsToolbarComponent;
  let fixture: ComponentFixture<CompareDrawingsToolbarComponent>;

  let annotationsFacade = MockService(AnnotationsFacade, {
    isAutoAlignComplete$: of(false),
  });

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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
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

  describe('ngOnInit', () => {
    it('should populate the names of the drawings to be compared', () => {
      component.originalDrawingName = 'original';
      component.revisedDrawingName = 'revised';
      const expected = 'original vs. revised';

      component.ngOnInit();
      fixture.detectChanges();
      const drawings = fixture.debugElement.nativeElement.querySelector('p');

      expect(drawings.textContent).toContain(expected);
      expect(component.drawingNamesText).toBe(expected);
    });
  });

  describe('onCancel()', () => {
    it('should cancel drawing compare if not performing manual alignment', () => {
      spyOn(component.cancelDrawingCompareMode, 'emit');
      component.isInManualAlignMode = false;
      component.onCancel();
      expect(component.cancelDrawingCompareMode.emit).toHaveBeenCalled();
    });

    it('should cancel manual alignment mode if performing manual alignment', () => {
      spyOn(component.manualAlignCancel, 'emit');
      component.isInManualAlignMode = true;
      component.onCancel();
      expect(component.manualAlignCancel.emit).toHaveBeenCalled();
    });
  });

  it('should activate manual align mode on click of manual align button', () => {
    spyOn(component.activateManualAlignMode, 'emit');
    component.beginManualAlignment();
    expect(component.activateManualAlignMode.emit).toHaveBeenCalled();
  });

  it('should emit manualAlignNext event when Next button clicked while in manual align mode', () => {
    spyOn(component.manualAlignNext, 'emit');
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
      spyOn(component.cancelDrawingCompareMode, 'emit');

      component.onExit();

      expect(component.cancelDrawingCompareMode.emit).toHaveBeenCalled();
    });
  });

  describe('onSaveOverlay', () => {
    it('should emit saveOverlay', () => {
      spyOn(component.saveOverlay, 'emit');

      component.onSaveOverlay();

      expect(component.saveOverlay.emit).toHaveBeenCalled();
    });
  });

  describe('onCopyAllAnnotations', () => {
    it('should emit copyAllAnnotations', () => {
      spyOn(component.copyAllAnnotations, 'emit');
      component.onCopyAllAnnotations();
      expect(component.copyAllAnnotations.emit).toHaveBeenCalled();
    });
  });

  describe('cancel Button', () => {
    it('should show the cancel button if saveOverlays is not enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = false;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#cancelButton'));
      expect(element).toBeTruthy();
    });

    it('should not show the cancel button if saveOverlays is enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#cancelButton'));
      expect(element).toBeFalsy();
    });

    it('should show the cancel button if in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;
      component.saveOverlaysEnabled = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#cancelButton'));
      expect(element).toBeTruthy();
    });
  });

  describe('exit Button', () => {
    it('should show the exit button if saveOverlays is enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#exitButton'));
      expect(element).toBeTruthy();
    });

    it('should not show the exit button if saveOverlays is not enabled', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = false;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#exitButton'));
      expect(element).toBeFalsy();
    });

    it('should not show the exit button if saveOverlays is enabled when in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;
      component.saveOverlaysEnabled = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#exitButton'));
      expect(element).toBeFalsy();
    });
  });

  describe('save overlay drawing names text', () => {
    it('should show the text on the left side of the screen if saveOverlays is enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = true;
      component.drawingNamesText = 'Test Text';

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayDrawingNamesText'));
      expect(element).toBeTruthy();
    });

    it('should not show the text on the left side of the screen if saveOverlays is not enabled', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = false;
      component.drawingNamesText = 'Test Text';

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayDrawingNamesText'));
      expect(element).toBeFalsy();
    });

    it('should not show the text on the left side of the screen if saveOverlays is enabled when in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;
      component.saveOverlaysEnabled = true;
      component.drawingNamesText = 'Test Text';

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayDrawingNamesText'));
      expect(element).toBeFalsy();
    });
  });

  describe('manual align Button', () => {
    it('should not show the manualAlign button if in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;
      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#manualAlignButton'));
      expect(element).toBeFalsy();
    });

    it('should show the manualAlign button in dark gray if saveOverlays is enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#manualAlignButton'));
      expect(element).toBeTruthy();
      expect(element.classes['tertiary-color']).toBeTruthy();
      expect(element.classes['secondary-color']).toBeFalsy();
    });

    it('should show the manualAlign button in light gray if saveOverlays is not enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = false;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#manualAlignButton'));
      expect(element).toBeTruthy();
      expect(element.classes['tertiary-color']).toBeFalsy();
      expect(element.classes['secondary-color']).toBeTruthy();
    });
  });

  describe('saveOverlayButton', () => {
    it('should show the saveOverlay button if saveOverlays is enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayButton'));
      expect(element).toBeTruthy();
    });

    it('should not show the saveOverlay button if saveOverlays is not enabled', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = false;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayButton'));
      expect(element).toBeFalsy();
    });

    it('should not show the saveOverlay button if saveOverlays is enabled when in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;
      component.saveOverlaysEnabled = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayButton'));
      expect(element).toBeFalsy();
    });
  });

  describe('drawing names text', () => {
    it('should show the text on the right side of the screen if saveOverlays is not enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = false;
      component.drawingNamesText = 'Test Text';

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#drawingNamesText'));
      expect(element).toBeTruthy();
    });

    it('should not show the text on the right side of the screen if saveOverlays is enabled', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = true;
      component.drawingNamesText = 'Test Text';

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#drawingNamesText'));
      expect(element).toBeFalsy();
    });

    it('should not show the text on the right side of the screen if saveOverlays is not enabled when in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;
      component.saveOverlaysEnabled = false;
      component.drawingNamesText = 'Test Text';

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#drawingNamesText'));
      expect(element).toBeFalsy();
    });
  });
});
