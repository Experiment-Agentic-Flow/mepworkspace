import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ManagePropertyButtonComponent } from './manage-property-button.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { By } from '@angular/platform-browser';

describe('ManagePropertyButtonComponent', () => {
  let component: ManagePropertyButtonComponent;
  let fixture: ComponentFixture<ManagePropertyButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManagePropertyButtonComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ManagePropertyButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show Property Column Options Popup on button click', () => {
    expect(component.showManagePropertyModal).toBeFalsy();

    component.showManagePropertyPopup();
    expect(component.showManagePropertyModal).toBeTruthy();
  });

  it('should close the property column options modal on cancel', () => {
    expect(component.showManagePropertyModal).toBeFalsy();
    component.showManagePropertyModal = true;
    let panelCloseSpy = jest.spyOn(component.managePropertyPopupClosed, 'emit');

    component.hideManagePropertyPopup();
    expect(component.showManagePropertyModal).toBeFalsy();
    expect(panelCloseSpy).toHaveBeenCalled();
  });

  it('should close popup and emit column configuration when changes are applied', () => {
    let applyChangesSpy = jest.spyOn(component.columnConfigApplied, 'emit');
    component.applyAndClosePropertyPopup([{id:'itemType', name:'Item Type'}]);

    expect(applyChangesSpy).toHaveBeenCalledWith([{ id: 'itemType', name: 'Item Type' }]);
    expect(component.showManagePropertyModal).toBeFalsy();
  });

  describe('Manage Property Button Disabled State', () => {
    it('should prevent showManagePropertyPopup from being called when button is disabled', () => {
      // Arrange
      component.disabled = true;
      fixture.detectChanges();
      jest.spyOn(component, 'showManagePropertyPopup');

      // Act
      const button = fixture.debugElement.query(By.css('#managePropertyButton'));
      button.nativeElement.click();
      fixture.detectChanges();

      // Assert
      expect(button.nativeElement.disabled).toBeTrue();
      expect(component.showManagePropertyPopup).not.toHaveBeenCalled();
    });

    it('should allow showManagePropertyPopup to be called when button is enabled', () => {
      // Arrange
      component.disabled = false;
      fixture.detectChanges();
      jest.spyOn(component, 'showManagePropertyPopup');

      // Act
      const button = fixture.debugElement.query(By.css('#managePropertyButton'));
      button.nativeElement.click();
      fixture.detectChanges();

      // Assert
      expect(button.nativeElement.disabled).toBeFalse();
      expect(component.showManagePropertyPopup).toHaveBeenCalled();
    });
  });
});
