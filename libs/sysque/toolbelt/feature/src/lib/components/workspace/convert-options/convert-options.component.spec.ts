import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConvertOptionsComponent } from './convert-options.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { provideMockStore } from '@ngrx/store/testing';
import { ConvertOptions } from '../../../models/convert-options-info';
import { SysqueAlertComponent } from '../.././../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';
import { DxButtonModule, DxPopupModule, DxTemplateModule } from 'devextreme-angular';

describe('ConvertOptionsComponent', () => {
  let component: ConvertOptionsComponent;
  let fixture: ComponentFixture<ConvertOptionsComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConvertOptionsComponent, SysqueAlertComponent],
      imports: [DxPopupModule, DxButtonModule, DxTemplateModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [provideMockStore({})],
    }).compileComponents();

    fixture = TestBed.createComponent(ConvertOptionsComponent);
    component = fixture.componentInstance;
    const data = new ConvertOptions();
    data.systemName = "My System";
    component.data = data;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should close window', () => {
    component.closeWindow();
    expect(component.visible).toBeFalsy();
  });

  it('should show alert window', () => {
    component.showAlert();
    expect(component.warningMessage).toBe('<div><strong>Caution</strong><br/><div><span>To avoid loss of custom data parameters values, verify the custom project data is also in the destination system prior to conversion</span>')
  });

  it('should get update retain checkbox state', () => {
    component.onRetainValueChanged({ detail: true });
    expect(component.isRetain).toBe(true);
  });

  it('should get update ignore checkbox state', () => {
    component.onIgonreValueChanged({ detail: true });
    expect(component.isIgnore).toBe(true);
  });

  it('should save and close window', () => {
    component.savedata({ event: true });
    expect(component.visible).toBeFalsy();
  });

  it('should show button content as Convert', () => {
    fixture.detectChanges();
    component.componentTitle = "Convert System";
    component.getButtonContent();
    expect(component.btnContent).toBe("Convert");
  });

});
