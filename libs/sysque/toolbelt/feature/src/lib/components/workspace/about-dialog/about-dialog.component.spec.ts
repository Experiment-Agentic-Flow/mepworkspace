/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AboutDialogComponent } from './about-dialog.component';
import { DxButtonModule, DxPopupComponent } from 'devextreme-angular';
import { AboutInfo } from '../../../models/about-info';
import { ABOUT_DIALOG_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/about-dialog-facade-interface';
import { of } from 'rxjs';


describe('AboutDialogComponent', () => {
  let component: AboutDialogComponent;
  let fixture: ComponentFixture<AboutDialogComponent>;
  const mockAboutDialogFacade = {
    closeWindow: jest.fn(),
    getUserData: jest.fn()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AboutDialogComponent, DxPopupComponent],
      imports: [DxButtonModule],
      providers: [
        { provide: ABOUT_DIALOG_FACADE_TOKEN, useValue: mockAboutDialogFacade }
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
    jest.spyOn(mockAboutDialogFacade, 'getUserData').mockReturnValue(of([]));
    expect(component).toBeTruthy();
  });

  it('should close window', () => {
    const spy = jest.spyOn(mockAboutDialogFacade, 'closeWindow');
    jest.spyOn(mockAboutDialogFacade, 'getUserData').mockReturnValue(of([]));
    component.closeWindow();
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