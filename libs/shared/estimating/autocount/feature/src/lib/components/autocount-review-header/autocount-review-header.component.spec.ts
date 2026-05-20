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

  describe('title input', () => {
    it('should default to empty string', () => {
      expect(component.title).toBe('');
    });

    it('should render an h3 when title is set', () => {
      component.title = 'My Title';
      fixture.detectChanges();

      const h3 = fixture.nativeElement.querySelector('h3');
      expect(h3?.textContent?.trim()).toBe('My Title');
    });

    it('should not render an h3 when title is empty', () => {
      component.title = '';
      fixture.detectChanges();

      const h3 = fixture.nativeElement.querySelector('h3');
      expect(h3).toBeNull();
    });
  });

  describe('showCloseButton input', () => {
    it('should default to false', () => {
      expect(component.showCloseButton).toBe(false);
    });

    it('should not render the close button when false', () => {
      component.showCloseButton = false;
      fixture.detectChanges();

      const closeBtn = fixture.nativeElement.querySelector('#closeAutoCountSidePanelBtn');
      expect(closeBtn).toBeNull();
    });

    it('should render the close button when true', () => {
      component.showCloseButton = true;
      fixture.detectChanges();

      const closeBtn = fixture.nativeElement.querySelector('#closeAutoCountSidePanelBtn');
      expect(closeBtn).not.toBeNull();
    });
  });

  describe('close output', () => {
    it('should emit when the close icon is clicked', () => {
      component.showCloseButton = true;
      fixture.detectChanges();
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
