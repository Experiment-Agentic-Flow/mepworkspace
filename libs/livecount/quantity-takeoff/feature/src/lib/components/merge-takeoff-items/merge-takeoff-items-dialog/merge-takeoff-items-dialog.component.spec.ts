import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MergeTakeoffItemsDialogComponent } from './merge-takeoff-items-dialog.component';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';

describe('MergeTakeoffItemsDialogComponent', () => {
  let component: MergeTakeoffItemsDialogComponent;
  let fixture: ComponentFixture<MergeTakeoffItemsDialogComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [
        MergeTakeoffItemsDialogComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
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

  describe('onCancel', () => {
    it('should emit close when Cancel button is clicked', () => {
      // Arrange
      jest.spyOn(component.close, 'emit');
      const cancelButton = fixture.debugElement.query(By.css('.theme-button-secondary'));

      // Act
      cancelButton.nativeElement.click();

      // Assert
      expect(component.close.emit).toHaveBeenCalledTimes(1);
    });
  });
});
