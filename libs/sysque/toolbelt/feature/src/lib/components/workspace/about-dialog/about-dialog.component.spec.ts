import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AboutDialogComponent } from './about-dialog.component';
import { DxButtonModule, DxPopupComponent } from 'devextreme-angular';
import { SysQuePopupComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-popup/sysque-popup.component';
import { SysQueSharedUiModule } from '../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { AboutInfo } from '../../../models/about-info';
import { ABOUT_DIALOG_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/about-dialog-facade-interface';
import { TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';


describe('AboutDialogComponent', () => {
  let component: AboutDialogComponent;
  let fixture: ComponentFixture<AboutDialogComponent>;
  const mockAboutDialogFacade = {
    closeWindow: jest.fn(),
    getUserData: jest.fn()
  };
  const mockToolbeltFacade = {
    showWindow: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AboutDialogComponent, SysQuePopupComponent, DxPopupComponent],
      imports: [DxButtonModule, SysQueSharedUiModule],
      providers: [
        { provide: ABOUT_DIALOG_FACADE_TOKEN, useValue: mockAboutDialogFacade },
        { provide: TOOLBELT_FACADE_TOKEN, useValue: mockToolbeltFacade }
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AboutDialogComponent);
    component = fixture.componentInstance;
    component.data = new AboutInfo();
    component.data.companyName = "test"
    component.data.copyrights = "test"
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close window', () => {
    const spy = jest.spyOn(mockAboutDialogFacade, 'closeWindow');
    component.closeWindow();
    expect(component.visible).toBeFalsy();
    expect(spy).toHaveBeenCalled();
  });


  it('should set userEmail and version on getInitialData', () => {
    // Arrange
    const expectedUserEmail = 'test@test.com';
    const expectedVersion = '1.0.0';
    component.userEmail = "";
    component.version = "";
    const messageHandlerSpy = jest.spyOn(mockAboutDialogFacade, 'getUserData').mockReturnValue({ item1: expectedUserEmail, item2: expectedVersion });

    // Act
    component.getInitialData();

    // Assert
    expect(messageHandlerSpy).toHaveBeenCalled();
    expect(component.userEmail).toEqual(expectedUserEmail);
    expect(component.version).toEqual(expectedVersion);
  });
});