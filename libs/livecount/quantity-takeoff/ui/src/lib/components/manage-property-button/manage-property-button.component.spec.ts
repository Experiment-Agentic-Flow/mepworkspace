import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal, WritableSignal } from '@angular/core';
import { ManagePropertyButtonComponent } from './manage-property-button.component';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { By } from '@angular/platform-browser';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ItemClickEvent } from 'devextreme/ui/drop_down_button';
import { MockComponent } from 'ng-mocks';
import { ManagePropertyContainerComponent } from '../manage-property-container/manage-property-container.component';
import { DxDropDownButtonComponent, DxDropDownButtonModule, DxPopupModule } from 'devextreme-angular';

describe('ManagePropertyButtonComponent', () => {
  let component: ManagePropertyButtonComponent;
  let fixture: ComponentFixture<ManagePropertyButtonComponent>;
  let featureFlagSignal: WritableSignal<boolean>;
  let mockFeatureFlagsApi: { getFlagStatus: jest.Mock };

  beforeEach(async () => {
    jest.resetAllMocks();

    featureFlagSignal = signal(false);
    mockFeatureFlagsApi = { getFlagStatus: jest.fn().mockReturnValue(featureFlagSignal) };

    await TestBed.configureTestingModule({
      imports: [
        ManagePropertyButtonComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideZoneChangeDetection(), { provide: FeatureFlagsApi, useValue: mockFeatureFlagsApi }],
    })
      .overrideComponent(ManagePropertyButtonComponent, {
        set: {
          imports: [
            TranslocoModule,
            DxPopupModule,
            DxDropDownButtonModule,
            MockComponent(ManagePropertyContainerComponent),
          ],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ManagePropertyButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show Property Column Options Popup on button click', () => {
    expect(component.activePropertiesModal()).toBeUndefined();

    component.showManagePropertyPopup();
    expect(component.activePropertiesModal()).toBe('Manage');
  });

  it('should close the property column options modal on cancel', () => {
    expect(component.activePropertiesModal()).toBeUndefined();
    component.activePropertiesModal.set('Manage');
    const panelCloseSpy = jest.spyOn(component.managePropertyPopupClosed, 'emit');

    component.hideManagePropertyPopup();
    expect(component.activePropertiesModal()).toBeUndefined();
    expect(panelCloseSpy).toHaveBeenCalled();
  });

  it('should close popup and emit column configuration when changes are applied', () => {
    const applyChangesSpy = jest.spyOn(component.columnConfigApplied, 'emit');
    component.applyAndClosePropertyPopup([{ id: 'itemType', name: 'Item Type' }]);

    expect(applyChangesSpy).toHaveBeenCalledWith([{ id: 'itemType', name: 'Item Type' }]);
    expect(component.activePropertiesModal()).toBeUndefined();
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

  it('should not render dx-drop-down-button when feature flag is OFF', () => {
    const dropdownButton = fixture.debugElement.query(By.css('dx-drop-down-button'));
    expect(dropdownButton).toBeNull();
  });

  it('should render plain #managePropertyButton when feature flag is OFF', () => {
    const button = fixture.debugElement.query(By.css('#managePropertyButton'));
    expect(button).not.toBeNull();
  });

  describe('when MergeProperties feature flag is enabled', () => {
    beforeEach(() => {
      featureFlagSignal.set(true);
      fixture.detectChanges();
    });

    it('should render dx-drop-down-button instead of plain button when FF is ON', () => {
      const dropdownButton = fixture.debugElement.query(By.css('dx-drop-down-button'));
      expect(dropdownButton).not.toBeNull();
    });

    it('should not render the plain #managePropertyButton when FF is ON', () => {
      const button = fixture.debugElement.query(By.css('#managePropertyButton'));
      expect(button).toBeNull();
    });

    it('should call showManagePropertyPopup when manage option is clicked', () => {
      // Arrange
      jest.spyOn(component, 'showManagePropertyPopup');
      const event = { itemData: { key: 'manage' } } as ItemClickEvent;

      // Act
      component.onPropertyDropdownItemClick(event);

      // Assert
      expect(component.showManagePropertyPopup).toHaveBeenCalled();
    });

    it('should call showMergePropertiesPopup when merge option is clicked', () => {
      // Arrange
      jest.spyOn(component, 'showMergePropertiesPopup');
      const event = { itemData: { key: 'merge' } } as ItemClickEvent;

      // Act
      component.onPropertyDropdownItemClick(event);

      // Assert
      expect(component.showMergePropertiesPopup).toHaveBeenCalled();
    });

    it('should set activePropertiesModal to Merge when showMergePropertiesPopup is called', () => {
      // Act
      component.showMergePropertiesPopup();

      // Assert
      expect(component.activePropertiesModal()).toBe('Merge');
    });

    it('should set activePropertiesModal to undefined when hideMergePropertiesPopup is called', () => {
      // Arrange
      component.activePropertiesModal.set('Merge');

      // Act
      component.hideMergePropertiesPopup();

      // Assert
      expect(component.activePropertiesModal()).toBeUndefined();
    });

    it('should disable the dropdown button when disabled input is true', () => {
      // Arrange
      component.disabled = true;
      fixture.detectChanges();

      // Act
      const dropdownButton = fixture.debugElement.query(By.directive(DxDropDownButtonComponent));

      // Assert
      expect(dropdownButton.componentInstance.disabled).toBe(true);
    });
  });
});
