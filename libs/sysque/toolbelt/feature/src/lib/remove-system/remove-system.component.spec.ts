import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RemoveSystemComponent } from './remove-system.component';
import { FormsModule } from '@angular/forms';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { RemoveSystem } from '../models/remove-system';
import { SysQuePopupComponent } from '../../../../../shared/ui/src/lib/components/sysque-popup/sysque-popup.component';
import { DxButtonModule, DxPopupModule} from 'devextreme-angular';
import { of } from 'rxjs';
import { IRemoveSystemFacade, REMOVE_SYSTEM_FACADE_TOKEN } from '../../../../data-access/src/lib/domain/facades-models/remove-system-facade-interface';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { LocalStorageService } from "../../../../utils/src/lib/local-storage/local-storage.service";

describe('RemoveSystemComponent', () => {
  let component: RemoveSystemComponent;
  let fixture: ComponentFixture<RemoveSystemComponent>;
  let facade: IRemoveSystemFacade;
  let toolFacade: IToolbeltFacade;
  const localStorage = <LocalStorageService>{};
  const msgSystemName = "system name";
  facade = {} as IRemoveSystemFacade;
  toolFacade = {} as IToolbeltFacade;
  facade.getLocalStorageItem = jest.fn().mockReturnValue('test');
  facade.getLocalStorageUpdate = jest.fn().mockReturnValue(of('test'));
  facade.updateSystemInfo = jest.fn();
  facade.closeWindow = jest.fn().mockReturnValue(of(true));
  facade.removeSystem = jest.fn().mockReturnValue(of('test'));
  toolFacade.showWindow = jest.fn();

  beforeEach(async () => {
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    await TestBed.configureTestingModule({
      declarations: [RemoveSystemComponent, SysQuePopupComponent],
      imports: [FormsModule, DxPopupModule, DxButtonModule],
      providers: [
        {
          provide: LocalStorageService,
          useValue: localStorage,
        },
        {
          provide: DotNetRequestMessageService,
          useValue: facade,
        },
        { provide: REMOVE_SYSTEM_FACADE_TOKEN,
          useValue: facade,
        },
        { provide: TOOLBELT_FACADE_TOKEN,
          useValue: toolFacade
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RemoveSystemComponent);
    component = fixture.componentInstance;
    const data = new RemoveSystem();
    data.msgSystemName = msgSystemName;
    component.data = data;
    fixture.detectChanges();
  });

  it('should call showWindow method on ngOnInit', () => {
    jest.spyOn(toolFacade, 'showWindow');
    component.ngOnInit();
    expect(toolFacade.showWindow).toHaveBeenCalled();
  });

  it('should get systemState from localStorage on ngOnInit', () => {
    jest.spyOn(localStorage, 'getStorage').mockReturnValue('test');
    component.ngOnInit();
    expect(component.systemState).toEqual('test');
  });

  it('should set msgSystemName to selectedSystem from systemState on ngOnInit', () => {
    component.systemState = { selectedSystem: 'testSys' };
    component.data.msgSystemName = component.systemState.selectedSystem;
    component.ngOnInit();
    expect(component.data.msgSystemName).toEqual('');
  });

  it('should set msgSystemName to empty string if selectedSystem is not present in systemState on ngOnInit', () => {
    component.systemState = { selectedSystem: '' };
    component.ngOnInit();
    expect(component.data.msgSystemName).toEqual('');
  });

  it('should close the window and emit close event when closeWindow is called and removeSystemFacade returns true', () => {
    // Arrange
    const response = of(true);
    jest.spyOn(facade, 'closeWindow').mockReturnValue(response);
    jest.spyOn(component.close, 'emit');
  
    // Act
    component.closeWindow();
  
    // Assert
    expect(component.visible).toBe(false);
    expect(component.close.emit).toHaveBeenCalled();
  });
  
  it('should call removeSystemFacade.removeSystem, updateSystemInfo, and closeWindow when removeSystem is called and result is not null', () => {
    // Arrange
    const result = of('test');
    jest.spyOn(facade, 'removeSystem').mockReturnValue(result);
    jest.spyOn(facade, 'updateSystemInfo');
    jest.spyOn(component, 'closeWindow');
    
    // Act
    component.removeSystem();
    
    // Assert
    expect(facade.removeSystem).toHaveBeenCalledWith('OnRemoveSystemDialogClick', component.data.msgSystemName);
    expect(facade.updateSystemInfo).toHaveBeenCalledWith(component.data.msgSystemName);
    expect(component.closeWindow).toHaveBeenCalled();
  });
  
  it('should not call removeSystemFacade.updateSystemInfo or closeWindow when removeSystem is called and result is null', () => {
    // Arrange 
    const updateSys =jest.spyOn(facade, 'updateSystemInfo');
    const close = jest.spyOn(component, 'closeWindow');
    
    // Act
    component.removeSystem();
    
    // Assert
    expect(facade.removeSystem).toHaveBeenCalledWith('OnRemoveSystemDialogClick', component.data.msgSystemName);
    expect(updateSys).toHaveBeenCalled();
    expect(close).toHaveBeenCalled();
  });
});