import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AutoRenameSelectionPreviewComponent } from './auto-rename-selection-preview.component';

describe('AutoRenameSelectionPreviewComponent', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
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
      declarations: [AutoRenameSelectionPreviewComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Selected snapshot image', () => {
    it('should show selected snapshot image', () => {
      const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.snapshotImageURL = 'snapshot-image-url';
      fixture.detectChanges();

      const image = fixture.debugElement.query(By.css('.image-content')).nativeElement as HTMLImageElement;
      expect(image.src).toContain('snapshot-image-url');
    });

    it('should show green border around selected snapshot image', () => {
      const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.snapshotImageURL = 'snapshot-image-url';
      fixture.detectChanges();

      const image = fixture.debugElement.query(By.css('.image-container-green-border')).nativeElement as HTMLDivElement;
      expect(image).not.toBeNull();
    });

    it('should show green tick image when snapshot image is selected', () => {
      const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.snapshotImageURL = 'snapshot-image-url';
      fixture.detectChanges();

      const image = fixture.debugElement.query(By.css('.green-circle-check')).nativeElement as HTMLDivElement;
      expect(image).not.toBeNull();
    });
  });

  describe('Active snaphot image preview', () => {
    it('should show active snapshot image preview', () => {
      const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.isSnapshotAreaSelected = true;
      fixture.detectChanges();

      const image = fixture.debugElement.query(By.css('.image-content')).nativeElement as HTMLImageElement;
      expect(image.src).toContain(component.ACTIVE_SELECTION_BOX_IMAGE);
    });
  });

  describe('Non-Active snaphot image preview', () => {
    it('should show non-active snapshot image preview', () => {
      const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.isSnapshotAreaSelected = false;
      fixture.detectChanges();

      const image = fixture.debugElement.query(By.css('.image-content')).nativeElement as HTMLImageElement;
      expect(image.src).toContain(component.NON_ACTIVE_SELECTION_BOX_IMAGE);
    });

    it('should able to click the non-active snapshot image preview', () => {
      const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.isSnapshotAreaSelected = false;
      fixture.detectChanges();

      const image = fixture.debugElement.query(By.css('.image-content')).nativeElement as HTMLImageElement;
      expect(image.classList).toContain('clickable');
    });

    it('should emit an event when non-active snapshot image preview is clicked', () => {
      const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      jest.spyOn(component.snapshotAreaSelected, 'emit');

      component.isSnapshotAreaSelected = false;
      fixture.detectChanges();
      const image = fixture.debugElement.query(By.css('.image-content')).nativeElement as HTMLImageElement;
      image.click();

      expect(component.snapshotAreaSelected.emit).toHaveBeenCalled();
    });
  });

  describe('Edit Selection', () => {
    it('should enable snapshot edit selection when snapshot image is available', () => {
      const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.snapshotImageURL = 'snapshot-image-url';
      fixture.detectChanges();

      const editButton = fixture.debugElement.query(By.css('.theme-button-outline')).nativeElement as HTMLButtonElement;
      expect(editButton.disabled).toBeFalsy();
    });

    it('should disabled snapshot edit selection when snapshot image is not available', () => {
      const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
      fixture.detectChanges();

      const editButton = fixture.debugElement.query(By.css('.theme-button-outline')).nativeElement as HTMLButtonElement;
      expect(editButton.disabled).toBeTruthy();
    });

    it('should emit an event when snapshot edit selection is clicked', () => {
      const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      jest.spyOn(component.editSelectionClicked, 'emit');

      component.snapshotImageURL = 'snapshot-image-url';
      fixture.detectChanges();
      const editButton = fixture.debugElement.query(By.css('.theme-button-outline')).nativeElement as HTMLButtonElement;
      editButton.click();

      expect(component.editSelectionClicked.emit).toHaveBeenCalled();
    });
  });
});
