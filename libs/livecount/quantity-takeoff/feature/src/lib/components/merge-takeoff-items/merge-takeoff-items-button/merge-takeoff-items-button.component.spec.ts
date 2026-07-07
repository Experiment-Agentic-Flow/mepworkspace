import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MergeTakeoffItemsButtonComponent } from './merge-takeoff-items-button.component';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('MergeTakeoffItemsButtonComponent', () => {
  let component: MergeTakeoffItemsButtonComponent;
  let fixture: ComponentFixture<MergeTakeoffItemsButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        MergeTakeoffItemsButtonComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MergeTakeoffItemsButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('openDialog', () => {
    it('should set showPopup signal to true', () => {
      // Arrange
      expect(component.showPopup()).toBe(false);

      // Act
      component.openDialog();

      // Assert
      expect(component.showPopup()).toBe(true);
    });
  });

  describe('closeDialog', () => {
    it('should set showPopup signal to false', () => {
      // Arrange
      component.showPopup.set(true);
      expect(component.showPopup()).toBe(true);

      // Act
      component.closeDialog();

      // Assert
      expect(component.showPopup()).toBe(false);
    });
  });
});
