import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MergeTakeoffItemsDialogComponent } from './merge-takeoff-items-dialog.component';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';

describe('MergeTakeoffItemsDialogComponent', () => {
  let component: MergeTakeoffItemsDialogComponent;
  let fixture: ComponentFixture<MergeTakeoffItemsDialogComponent>;

  const translocoConfig = {
    langs: {
      en: {
        quantityTakeoffUi: {
          mergeTakeoffDialog: {
            mergeInto: 'Merge into',
            description: 'Merge the selected takeoff items into an existing, or create a new item.',
            cancel: 'Cancel',
            merge: 'Merge',
          },
        },
      },
    },
    translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [MergeTakeoffItemsDialogComponent, TranslocoTestingModule.forRoot(translocoConfig)],
    })
      .overrideComponent(MergeTakeoffItemsDialogComponent, {
        set: {
          imports: [TranslocoModule],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(MergeTakeoffItemsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Template', () => {
    it('should render "Merge into" as bold label', () => {
      // Arrange / Act — rendered on detectChanges
      const label = fixture.debugElement.query(By.css('.merge-into-label'));

      // Assert
      expect(label).toBeTruthy();
      expect(label.nativeElement.textContent.trim()).toBe('Merge into');
    });

    it('should render description text', () => {
      // Arrange / Act — rendered on detectChanges
      const description = fixture.debugElement.query(By.css('.merge-description'));

      // Assert
      expect(description).toBeTruthy();
      expect(description.nativeElement.textContent.trim()).toBe(
        'Merge the selected takeoff items into an existing, or create a new item.'
      );
    });

    it('should render Cancel button with correct label', () => {
      // Arrange / Act — rendered on detectChanges
      const cancelButton = fixture.debugElement.query(By.css('.theme-button-outline'));

      // Assert
      expect(cancelButton).toBeTruthy();
      expect(cancelButton.nativeElement.textContent.trim()).toBe('Cancel');
    });

    it('should render Merge button in disabled state', () => {
      // Arrange / Act — rendered on detectChanges
      const mergeButton = fixture.debugElement.query(By.css('.theme-button-primary'));

      // Assert
      expect(mergeButton).toBeTruthy();
      expect(mergeButton.nativeElement.disabled).toBe(true);
    });
  });

  describe('onCancel', () => {
    it('should emit close when Cancel button is clicked', () => {
      // Arrange
      jest.spyOn(component.close, 'emit');
      const cancelButton = fixture.debugElement.query(By.css('.theme-button-outline'));

      // Act
      cancelButton.nativeElement.click();

      // Assert
      expect(component.close.emit).toHaveBeenCalledTimes(1);
    });

    it('should not emit close when Merge button is clicked because it is disabled', () => {
      // Arrange
      jest.spyOn(component.close, 'emit');
      const mergeButton = fixture.debugElement.query(By.css('.theme-button-primary'));

      // Act
      mergeButton.nativeElement.click();

      // Assert
      expect(component.close.emit).not.toHaveBeenCalled();
    });
  });
});
