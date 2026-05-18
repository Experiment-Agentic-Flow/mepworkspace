import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AutocountReviewHeaderComponent } from './autocount-review-header.component';

describe('AutocountReviewHeaderComponent', () => {
  let component: AutocountReviewHeaderComponent;
  let fixture: ComponentFixture<AutocountReviewHeaderComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      declarations: [AutocountReviewHeaderComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(AutocountReviewHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('showMissedSymbolsToggle input', () => {
    it('should default to true', () => {
      expect(component.showMissedSymbolsToggle).toBe(true);
    });

    it('should apply active class to the drawing button when true', () => {
      component.showMissedSymbolsToggle = true;
      fixture.detectChanges();

      const buttons = fixture.debugElement.queryAll(By.css('.view-toggle-btn'));
      expect(buttons[0].classes['active']).toBeFalsy();
      expect(buttons[1].classes['active']).toBeTruthy();
    });

    it('should apply active class to the grid button when false', () => {
      component.showMissedSymbolsToggle = false;
      fixture.detectChanges();

      const buttons = fixture.debugElement.queryAll(By.css('.view-toggle-btn'));
      expect(buttons[0].classes['active']).toBeTruthy();
      expect(buttons[1].classes['active']).toBeFalsy();
    });
  });

  describe('close output', () => {
    it('should emit when the chevron back icon is clicked', () => {
      jest.spyOn(component.close, 'emit');

      const chevronIcon = fixture.debugElement.queryAll(By.css('i.modus-icons'))[0];
      chevronIcon.nativeElement.click();

      expect(component.close.emit).toHaveBeenCalledTimes(1);
    });

    it('should emit when the close icon is clicked', () => {
      jest.spyOn(component.close, 'emit');

      const closeIcon = fixture.debugElement.query(By.css('#closeAutoCountSidePanelBtn'));
      closeIcon.nativeElement.click();

      expect(component.close.emit).toHaveBeenCalledTimes(1);
    });
  });

  describe('reviewInGrid output', () => {
    it('should emit when the grid view button is clicked', () => {
      jest.spyOn(component.reviewInGrid, 'emit');

      const buttons = fixture.debugElement.queryAll(By.css('.view-toggle-btn'));
      buttons[0].nativeElement.click();

      expect(component.reviewInGrid.emit).toHaveBeenCalledTimes(1);
    });
  });

  describe('reviewOnDrawing output', () => {
    it('should emit when the drawing view button is clicked', () => {
      jest.spyOn(component.reviewOnDrawing, 'emit');

      const buttons = fixture.debugElement.queryAll(By.css('.view-toggle-btn'));
      buttons[1].nativeElement.click();

      expect(component.reviewOnDrawing.emit).toHaveBeenCalledTimes(1);
    });
  });
});
