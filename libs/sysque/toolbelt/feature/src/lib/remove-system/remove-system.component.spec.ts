import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RemoveSystemComponent } from './remove-system.component';
import { FormsModule } from '@angular/forms';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { RemoveSystem } from '../models/remove-system';
import { SysQuePopupComponent } from '../../../../../shared/ui/src/lib/components/sysque-popup/sysque-popup.component';
import { DxButtonModule, DxPopupModule, DxSelectBoxModule, DxTemplateHost, DxTemplateModule } from 'devextreme-angular';

describe('RemoveSystemComponent', () => {
  let component: RemoveSystemComponent;
  let fixture: ComponentFixture<RemoveSystemComponent>;
  const msgSystemName = "system name"
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RemoveSystemComponent, SysQuePopupComponent],
      imports: [FormsModule, DxPopupModule, DxButtonModule],
      providers: [DotNetRequestMessageService],
    }).compileComponents();

    fixture = TestBed.createComponent(RemoveSystemComponent);
    component = fixture.componentInstance;
    const data = new RemoveSystem();
    data.msgSystemName = msgSystemName;
    component.data = data;
    fixture.detectChanges();
  });

  it('should close window', () => {
    component.closeWindow();
    expect(component.visible).toBeFalsy();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should remove system', () => {
    jest.spyOn(component, 'closeWindow');
    component.removeSystem();
    expect(component.closeWindow).toHaveBeenCalled();
  });

  it('should call messageHandler.sendRequest with correct arguments', () => {
    const spy = jest.spyOn(component.messageHandler, 'sendRequest');
    component.removeSystem();
    expect(spy).toHaveBeenCalledWith('removeSystem', component.data.msgSystemName);
  });
  
  it('should call closeWindow() if response is not null', () => {
    jest.spyOn(component.messageHandler, 'sendRequest').mockReturnValue('some response' as any);
    const spy = jest.spyOn(component, 'closeWindow');
    component.removeSystem();
    expect(spy).toHaveBeenCalled();
  });
  
  it('should not call closeWindow() if response is null', () => {
    jest.spyOn(component.messageHandler, 'sendRequest').mockReturnValue(null as any);
    const spy = jest.spyOn(component, 'closeWindow');
    component.removeSystem();
    expect(spy).not.toHaveBeenCalled();
  });
});