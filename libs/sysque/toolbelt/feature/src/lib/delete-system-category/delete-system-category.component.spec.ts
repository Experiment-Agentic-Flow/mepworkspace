/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeleteSystemCategoryComponent } from './delete-system-category.component';
import { DeleteSystemCategory } from '../models/delete-system-category';
import { DxButtonComponent } from 'devextreme-angular';
import { of } from 'rxjs';
import {
  IDeleteSystemCategoryFacade,
  DELETE_SYSTEM_CATEGORY_FACADE_TOKEN,
} from '../../../../data-access/src/lib/domain/facades-models/delete-system-category-facade-interface';
import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { GlobalConstants } from '../constants/global-constants';
import { CategoryOptionsReturnCodes } from '../models/category-options-return-codes';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { SysqueFrameModule } from '../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysQueCategoryOperationsResult, SysQueSystemsOperationsResult } from '../models/sysque-systems-operations';
import { SystemOptionsReturnCodes } from '../sysque-system-category-options/sysque-system-category-options.component';
import { AlertStatus } from '../../../../../shared/ui/src/lib/components/alert/alert-types';
import { AlertComponent } from '../../../../../shared/ui/src/lib/components/alert';

describe('DeleteSystemCategoryComponent', () => {
  let component: DeleteSystemCategoryComponent;
  let fixture: ComponentFixture<DeleteSystemCategoryComponent>;
  let facade: IDeleteSystemCategoryFacade;
  let mockActivatedRoute;
  const localStorage = <LocalStorageService>{};
  const msgSystemName = 'system name';
  facade = {} as IDeleteSystemCategoryFacade;
  facade.getSystemState = jest.fn().mockReturnValue('test');
  facade.updateSystemInfo = jest.fn();
  facade.closeWindow = jest.fn().mockReturnValue(of(true));
  facade.removeSystem = jest.fn().mockReturnValue(of('test'));
  facade.deleteCategory = jest.fn().mockReturnValue(CategoryOptionsReturnCodes.Success);
  facade.windowResize = jest.fn();

  beforeEach(async () => {
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    mockActivatedRoute = {
      data: of({ isSystemOperation: true }),
    };

    await TestBed.configureTestingModule({
      declarations: [DeleteSystemCategoryComponent, MockComponent(DxButtonComponent), MockComponent(AlertComponent)],
      imports: [CommonModule, SysqueFrameModule],
      providers: [
        {
          provide: LocalStorageService,
          useValue: localStorage,
        },
        { provide: DELETE_SYSTEM_CATEGORY_FACADE_TOKEN, useValue: facade },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(DeleteSystemCategoryComponent);
    component = fixture.componentInstance;
    component.componentTitle = 'Remove System';
    const data = new DeleteSystemCategory();
    data.msgSystemCategorymName = msgSystemName;
    component.data = data;
    fixture.detectChanges();
  });

  it('should set componentTitle to DELETE_CATEGORY_NAME_DIALOG when isSystemOperation is false', () => {
    mockActivatedRoute.data = of({ isSystemOperation: false });
    component.ngOnInit();
    expect(component.componentTitle).toEqual(GlobalConstants.DELETE_CATEGORY_NAME_DIALOG);
  });

  it('should set componentTitle to DELETE_SYSTEM_NAME_DIALOG when isSystemOperation is true', () => {
    mockActivatedRoute.data = of({ isSystemOperation: true });
    component.ngOnInit();
    expect(component.componentTitle).toEqual(GlobalConstants.DELETE_SYSTEM_NAME_DIALOG);
  });

  it('should get systemState from localStorage on ngOnInit', () => {
    component.componentTitle = GlobalConstants.CreateSystem;
    jest.spyOn(localStorage, 'getStorage').mockReturnValue('test');

    component.ngOnInit();

    expect(component.systemState).toEqual('test');
  });

  it('should close the window and emit close event when closeWindow is called', () => {
    // Arrange
    jest.spyOn(facade, 'closeWindow').mockReturnValue();
    jest.spyOn(component.close, 'emit');

    // Act
    component.closeWindow();

    // Assert
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should show alert message and resize window', (done) => {
    const testAlertMessage = 'Test alert message';
    component.showAlertMessage(testAlertMessage);

    expect(component.showClose).toEqual(false);
    expect(component.alertStatus).toEqual(AlertStatus.Warning);
    expect(component.alertName).toEqual('Failure');
    expect(component.alertMessage).toEqual(testAlertMessage);
    expect(component.contentHeight).toEqual('160px');
    expect(component.isAlertVisible).toEqual(true);
    expect(facade.windowResize).toHaveBeenCalledWith(component.alertHeight);

    setTimeout(() => {
      expect(component.isAlertVisible).toEqual(false);
      expect(component.contentHeight).toEqual('90px');
      expect(facade.windowResize).toHaveBeenCalledWith(component.nonAlertHeight);
      done();
    }, 3000);
  });

  it('should dismiss alert and resize window', () => {
    component.onDismissClick();

    expect(component.contentHeight).toEqual('90px');
    expect(facade.windowResize).toHaveBeenCalledWith(component.nonAlertHeight);
  });

  it('should call deleteSystemCategoryFacade.deleteSystem, updateSystemInfo, and closeWindow when window is System and result is not null', () => {
    // Arrange
    component.windowType = GlobalConstants.System;
    const result: SysQueSystemsOperationsResult = {
      returnCode: SystemOptionsReturnCodes.Success,
      systems: [],
    };
    const data = new DeleteSystemCategory();
    data.msgSystemCategorymName = 'systemName';
    component.data = data;
    jest.spyOn(facade, 'removeSystem').mockReturnValue(of(result));
    jest.spyOn(facade, 'updateSystemInfo');
    jest.spyOn(component, 'closeWindow');

    // Act
    component.deleteSystemCategory();

    // Assert
    expect(facade.removeSystem).toHaveBeenCalledWith(
      GlobalConstants.DeleteSystemRequestName,
      component.data.msgSystemCategorymName
    );
    expect(facade.updateSystemInfo).toHaveBeenCalledWith(result.systems, null);
    expect(component.closeWindow).toHaveBeenCalled();
  });

  it('should not call deleteSystemFacade.updateSystemInfo or closeWindow when window is System and result is not null', () => {
    // Arrange
    component.windowType = GlobalConstants.System;
    const data = new DeleteSystemCategory();
    data.msgSystemCategorymName = 'systemName';
    component.data = data;
    const updateSys = jest.spyOn(facade, 'updateSystemInfo');
    const close = jest.spyOn(component, 'closeWindow');

    // Act
    component.deleteSystemCategory();

    // Assert
    expect(facade.removeSystem).toHaveBeenCalledWith(
      GlobalConstants.DeleteSystemRequestName,
      component.data.msgSystemCategorymName
    );
    expect(updateSys).toHaveBeenCalled();
    expect(close).toHaveBeenCalled();
  });

  it('should call deleteSystemCategoryFacade.deleteCategory with result Success', () => {
    //Arrange
    component.windowType = GlobalConstants.Category;
    const data = new DeleteSystemCategory();
    const result: SysQueCategoryOperationsResult = {
      returnCode: CategoryOptionsReturnCodes.Success,
      categories: [],
    };
    data.msgSystemCategorymName = 'categoryName';
    component.data = data;
    component.systemName = 'systemName';
    jest.spyOn(component, 'deleteCategory');
    jest.spyOn(component, 'closeWindow');
    jest.spyOn(facade, 'deleteCategory').mockReturnValue(of(result));
    jest.spyOn(facade, 'updateSystemInfo');

    //Act
    component.deleteSystemCategory();

    //Assert
    expect(facade.updateSystemInfo).toHaveBeenCalledWith(null, result.categories);
    expect(component.closeWindow).toHaveBeenCalled();
  });

  it('should call deleteSystemCategoryFacade.deleteSystem with result CustomContent', () => {
    //Arrange
    component.windowType = GlobalConstants.Category;
    const data = new DeleteSystemCategory();
    const result: SysQueCategoryOperationsResult = {
      returnCode: CategoryOptionsReturnCodes.CustomContent,
      categories: null,
    };
    data.msgSystemCategorymName = 'categoryName';
    component.data = data;
    component.systemName = 'systemName';
    jest.spyOn(component, 'deleteCategory');
    jest.spyOn(component, 'showAlertMessage');
    jest.spyOn(facade, 'windowResize');
    jest.spyOn(facade, 'deleteCategory').mockReturnValue(of(result));

    //Act
    component.deleteSystemCategory();

    //Assert
    expect(component.showAlertMessage).toHaveBeenCalledWith(
      GlobalConstants.CustomContentDelete +
        data.msgSystemCategorymName +
        '... ' +
        GlobalConstants.CustomContentTabRequired
    );
  });

  it('should call deleteSystemCategoryFacade.deleteSystem with result Error', () => {
    //Arrange
    component.windowType = GlobalConstants.Category;
    const data = new DeleteSystemCategory();
    const result: SysQueCategoryOperationsResult = {
      returnCode: CategoryOptionsReturnCodes.Error,
      categories: null,
    };
    data.msgSystemCategorymName = 'categoryName';
    component.data = data;
    component.systemName = 'systemName';
    jest.spyOn(component, 'deleteCategory');
    jest.spyOn(component, 'showAlertMessage');
    jest.spyOn(facade, 'windowResize');
    jest.spyOn(facade, 'deleteCategory').mockReturnValue(of(result));

    //Act
    component.deleteSystemCategory();

    //Assert
    expect(component.showAlertMessage).toHaveBeenCalledWith(GlobalConstants.ErrorCategoryOptions);
  });
});
