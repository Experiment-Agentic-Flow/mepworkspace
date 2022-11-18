import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CompareDrawingsToolbarComponent } from './compare-drawings-toolbar.component';

describe('CompareDrawingsToolbarComponent', () => {
  let component: CompareDrawingsToolbarComponent;
  let fixture: ComponentFixture<CompareDrawingsToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [CompareDrawingsToolbarComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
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

  it('should cancel drawing compare mode on click of cancel button', () => {
    spyOn(component.cancelDrawingCompareMode, 'emit');
    component.cancelDrawingCompare();
    expect(component.cancelDrawingCompareMode.emit).toHaveBeenCalled();
  });

  it('should activate manual align mode on click of manual align button', () => {
    spyOn(component.activateManualAlignMode, 'emit');
    component.beginManualAlignment();
    expect(component.activateManualAlignMode.emit).toHaveBeenCalled();
  });

	it('should show the (empty) left-hand placeholder section when not manually aligning', () => {
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = false;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#leftDivPlaceholder'));
		expect(element).toBeTruthy();
	});

	it('should NOT show the (empty) left-hand placeholder section when manually aligning', () => {
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = true;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#leftDivPlaceholder'));
		expect(element).toBeFalsy();
	});

	it('should show the left-hand drawing names section when manually aligning', () => {
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = true;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#leftDiv'));
		expect(element).toBeTruthy();
	});

	it('should NOT show the (empty) left-hand drawing names section when not manually aligning', () => {
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = false;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#leftDiv'));
		expect(element).toBeFalsy();
	});

  describe('onCopyAllAnnotations', () => {
    it('should emit copyAllAnnotations', () => {
      spyOn(component.copyAllAnnotations, 'emit');
      component.onCopyAllAnnotations();
      expect(component.copyAllAnnotations.emit).toHaveBeenCalled();
    });
  });
});
