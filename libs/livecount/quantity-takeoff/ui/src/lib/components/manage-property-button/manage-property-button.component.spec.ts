import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal, WritableSignal } from '@angular/core';
import { ManagePropertyButtonComponent } from './manage-property-button.component';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { By } from '@angular/platform-browser';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ItemClickEvent } from 'devextreme/ui/drop_down_button';
import { MockComponent, MockModule } from 'ng-mocks';
import { ManagePropertyContainerComponent } from '../manage-property-container/manage-property-container.component';
import { MergePropertiesModalComponent } from '../merge-properties-modal/merge-properties-modal.component';
import { DxDropDownButtonModule, DxPopupModule } from 'devextreme-angular';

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
            MockModule(DxPopupModule),
            MockModule(DxDropDownButtonModule),
            MockComponent(ManagePropertyContainerComponent),
            MockComponent(MergePropertiesModalComponent),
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

  it('should render plain manage property button when MergeProperties feature flag is disabled', () => {
    const button = fixture.debugElement.query(By.css('#managePropertyButton'));
    expect(button).not.toBeNull();
  });

  it('should not render dropdown button when MergeProperties feature flag is disabled', () => {
    const dropdownButton = fixture.debugElement.query(By.css('dx-drop-down-button'));
    expect(dropdownButton).toBeNull();
  });

  describe('manage property popup', () => {
    it('should render manage property popup in DOM when manage property button is clicked', () => {
      // Act
      const button = fixture.debugElement.query(By.css('#managePropertyButton'));
      button.nativeElement.click();
      fixture.detectChanges();

      // Assert
      expect(fixture.debugElement.query(By.css('#managePropertyModalId'))).not.toBeNull();
    });

    it('should remove manage property popup from DOM and emit managePropertyPopupClosed when popup is dismissed', () => {
      // Arrange
      jest.spyOn(component.managePropertyPopupClosed, 'emit');
      const button = fixture.debugElement.query(By.css('#managePropertyButton'));
      button.nativeElement.click();
      fixture.detectChanges();

      // Act
      fixture.debugElement.query(By.css('#managePropertyModalId')).triggerEventHandler('onHiding', {});
      fixture.detectChanges();

      // Assert
      expect(fixture.debugElement.query(By.css('#managePropertyModalId'))).toBeNull();
      expect(component.managePropertyPopupClosed.emit).toHaveBeenCalled();
    });

    it('should remove manage property popup from DOM and emit columnConfigApplied when container applies changes', () => {
      // Arrange
      jest.spyOn(component.columnConfigApplied, 'emit');
      const button = fixture.debugElement.query(By.css('#managePropertyButton'));
      button.nativeElement.click();
      fixture.detectChanges();

      // Act
      const containerEl = fixture.debugElement.query(By.directive(ManagePropertyContainerComponent));
      containerEl.componentInstance.columnConfigApplied.emit([{ id: 'itemType', name: 'Item Type' }]);
      fixture.detectChanges();

      // Assert
      expect(component.columnConfigApplied.emit).toHaveBeenCalledWith([{ id: 'itemType', name: 'Item Type' }]);
      expect(fixture.debugElement.query(By.css('#managePropertyModalId'))).toBeNull();
    });

    describe('disabled state', () => {
      it('should not open manage property popup when button is disabled', () => {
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

      it('should open manage property popup when button is enabled', () => {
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

  describe('when MergeProperties feature flag is enabled', () => {
    beforeEach(() => {
      featureFlagSignal.set(true);
      fixture.detectChanges();
    });

    it('should render dropdown button instead of plain manage property button', () => {
      const dropdownButton = fixture.debugElement.query(By.css('dx-drop-down-button'));
      expect(dropdownButton).not.toBeNull();
    });

    it('should not render plain manage property button', () => {
      const button = fixture.debugElement.query(By.css('#managePropertyButton'));
      expect(button).toBeNull();
    });

    it('should render manage property popup in DOM when manage dropdown option is selected', () => {
      // Act
      component.onPropertyDropdownItemClick({ itemData: { key: 'manage' } } as ItemClickEvent);
      fixture.detectChanges();

      // Assert
      expect(fixture.debugElement.query(By.css('#managePropertyModalId'))).not.toBeNull();
    });

    describe('merge properties popup', () => {
      it('should render merge properties popup in DOM when merge dropdown option is selected', () => {
        // Act
        component.onPropertyDropdownItemClick({ itemData: { key: 'merge' } } as ItemClickEvent);
        fixture.detectChanges();

        // Assert
        expect(fixture.debugElement.query(By.css('#mergePropertiesModalId'))).not.toBeNull();
      });

      it('should remove merge properties popup from DOM when popup is dismissed', () => {
        // Arrange
        component.onPropertyDropdownItemClick({ itemData: { key: 'merge' } } as ItemClickEvent);
        fixture.detectChanges();

        // Act
        fixture.debugElement.query(By.css('#mergePropertiesModalId')).triggerEventHandler('onHiding', {});
        fixture.detectChanges();

        // Assert
        expect(fixture.debugElement.query(By.css('#mergePropertiesModalId'))).toBeNull();
      });

      it('should disable dropdown button when disabled input is true', () => {
        // Arrange
        component.disabled = true;
        fixture.detectChanges();

        // Assert
        const dropdownButton = fixture.debugElement.query(By.css('dx-drop-down-button'));
        expect(dropdownButton.componentInstance.disabled).toBe(true);
      });

      it('should close merge popup and emit mergePropertiesRequested when merge modal emits merge event', () => {
        // Arrange
        jest.spyOn(component.mergePropertiesRequested, 'emit');
        component.onPropertyDropdownItemClick({ itemData: { key: 'merge' } } as ItemClickEvent);
        fixture.detectChanges();

        const mergeModalEl = fixture.debugElement.query(By.directive(MergePropertiesModalComponent));
        const mergePayload = {
          mergedName: 'Combined Length',
          selectedProperties: [
            { id: 'prop1', name: 'Length 1', selected: true, disabled: false },
            { id: 'prop2', name: 'Length 2', selected: true, disabled: false },
          ],
        };

        // Act
        mergeModalEl.componentInstance.merge.emit(mergePayload);
        fixture.detectChanges();

        // Assert
        expect(component.mergePropertiesRequested.emit).toHaveBeenCalledWith(mergePayload);
        expect(fixture.debugElement.query(By.css('#mergePropertiesModalId'))).toBeNull();
      });

      it('should close merge popup when merge modal emits close event', () => {
        // Arrange
        component.onPropertyDropdownItemClick({ itemData: { key: 'merge' } } as ItemClickEvent);
        fixture.detectChanges();

        const mergeModalEl = fixture.debugElement.query(By.directive(MergePropertiesModalComponent));

        // Act
        mergeModalEl.componentInstance.close.emit();
        fixture.detectChanges();

        // Assert
        expect(fixture.debugElement.query(By.css('#mergePropertiesModalId'))).toBeNull();
      });
    });
  });
});
