import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfigurationLocationComponent } from './configuration-location.component';
import { SysqueAlertComponent } from '../.././../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';
import { FormsModule } from '@angular/forms';
import { DxButtonModule, DxPopupModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { ConfigurationLocationInfo } from '../../../models/configuration-location-model';
import { SysQueSharedUiModule } from '../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';

describe('ConfigurationLocationComponent', () => {
  let component: ConfigurationLocationComponent;
  let fixture: ComponentFixture<ConfigurationLocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConfigurationLocationComponent, SysqueAlertComponent],
      imports: [FormsModule, DxPopupModule, DxSelectBoxModule, DxButtonModule, DxTemplateModule, SysQueSharedUiModule]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfigurationLocationComponent);
    component = fixture.componentInstance;
    component.data = new ConfigurationLocationInfo();
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should show the alert message when showAlert is called', () => {
    component.showAlert();
    expect(component.warningMessage).toBe("<div><strong>Failure</strong><br/><div><Span>Specified path doesn't contain Configuration files. Please select another path.</Span>");
    expect(component.height).toBe(350);
    expect(component.width).toBe(539);
  });

  it('should hide the alert message when hideAlert is called', () => {
    component.hideAlert();
    expect(component.warningMessage).toBe('');
    expect(component.height).toBe(298);
    expect(component.width).toBe(493);
  });

  it('should revert the value of the path input element to the default location', () => {
    component.defaultLocation = 'path/to/default-location.xml';
    component.input.nativeElement.value = 'path/to/new-location.xml';
    component.onRevertClick();
    expect(component.input.nativeElement.value).toBe('path/to/default-location.xml');
  });

  it('should set the value of the path input element when a valid file is selected', () => {
    const file = new File([''], 'valid-file.xml', { type: 'text/xml' });
    Object.defineProperty(file, 'webkitRelativePath', { value: 'path/to/valid-file.xml' });
    const event = { target: { files: [file] } };
    component.isDisabledPath = true;
    component.onFileSelected(event);
    expect(component.input.nativeElement.value).toBe(component.defaultLocation);
  });

  it('should show an alert and disable the button when an invalid file is selected', () => {
    const file = new File([''], 'invalid-file.txt', { type: 'text/plain' });
    const event = { target: { files: [file] } };
    component.isDisabledPath = true;
    component.onFileSelected(event);
    expect(component.warningMessage).toBeTruthy();
    expect(component.isDisabledButton).toBe(true);
  }); 

  it('should set visible to false and emit close event when closeWindow is called', () => {
    const fixture = TestBed.createComponent(ConfigurationLocationComponent);
    const component = fixture.componentInstance;
    jest.spyOn(component.close, 'emit');
    component.closeWindow();
    expect(component.visible).toBe(false);
    expect(component.close.emit).toHaveBeenCalled();
  });

  describe('ConfigurationLocationComponent', () => {
    // existing tests
    describe('onDismissClick', () => {
      it('should set height to 298 when event is truthy', () => {
        // Arrange
        const component = new ConfigurationLocationComponent();
        component.height = 350;
        const event = true;

        // Act
        component.onDismissClick(event);

        // Assert
        expect(component.height).toBe(298);
      });

      describe('ConfigurationLocationComponent', () => {
        // existing tests
        it('should not change height when event is falsy', () => {
          // Arrange
          const component = new ConfigurationLocationComponent();
          component.height = 350;
          const event = false;

          // Act
          component.onDismissClick(event);

          // Assert
          expect(component.height).toBe(350);
        });
      });
    });

    describe('onFileSelected', () => {
      it('should show an alert and disable the button when no file ends with xml and includes ElectricalSpecification in its name', () => {
        // Arrange
        const component = new ConfigurationLocationComponent();
        const event = { target: { files: [{ name: 'invalid-file.txt', webkitRelativePath: 'path/to/invalid-file.txt' }] } };

        // Act
        component.onFileSelected(event);

        // Assert
        expect(component.warningMessage).toBeTruthy();
        expect(component.isDisabledButton).toBe(true);
      });
    });
  });
});