/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeleteSystemCategoryComponent } from './delete-system-category.component';
import { FormsModule } from '@angular/forms';
import { DeleteSystemCategory } from '../models/delete-system-category';
import { SysQuePopupComponent } from '../../../../../shared/ui/src/lib/components/sysque-popup/sysque-popup.component';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';
import { of } from 'rxjs';
import {
  IDeleteSystemCategoryFacade,
  DELETE_SYSTEM_CATEGORY_FACADE_TOKEN,
} from '../../../../data-access/src/lib/domain/facades-models/delete-system-category-facade-interface';
import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { GlobalConstants } from '../constants/global-constants';
import { CategoryOptionsReturnCodes } from '../models/category-options-return-codes';

describe('DeleteSystemCategoryComponent', () => {
  let component: DeleteSystemCategoryComponent;
  let fixture: ComponentFixture<DeleteSystemCategoryComponent>;
  let facade: IDeleteSystemCategoryFacade;
  const localStorage = <LocalStorageService>{};
  facade = {} as IDeleteSystemCategoryFacade;
  facade.getSystemState = jest.fn().mockReturnValue('test');
  facade.updateSystemInfo = jest.fn();
  facade.closeWindow = jest.fn().mockReturnValue(of(true));
  facade.deleteSystem = jest.fn().mockReturnValue(of('test'));
  facade.deleteCategory = jest.fn().mockReturnValue(CategoryOptionsReturnCodes.Success);
  facade.showWindow = jest.fn();

  beforeEach(async () => {
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    await TestBed.configureTestingModule({
      declarations: [DeleteSystemCategoryComponent, SysQuePopupComponent],
      imports: [FormsModule, DxPopupModule, DxButtonModule],
      providers: [
        {
          provide: LocalStorageService,
          useValue: localStorage,
        },
        { provide: DELETE_SYSTEM_CATEGORY_FACADE_TOKEN, useValue: facade },
      ],
    }).compileComponents();

    component.componentTitle = GlobalConstants.CreateSystem;
    fixture = TestBed.createComponent(DeleteSystemCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should call showWindow method on ngOnInit', () => {
    component.componentTitle = GlobalConstants.CreateSystem;
    jest.spyOn(facade, 'showWindow');

    component.ngOnInit();

    expect(facade.showWindow).toHaveBeenCalled();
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
    expect(component.visible).toBe(false);
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should call deleteSystemCategoryFacade.deleteSystem, updateSystemInfo, and closeWindow when window is System and result is not null', () => {
    // Arrange
    component.windowType = GlobalConstants.System;
    const data = new DeleteSystemCategory();
    data.msgSystemCategorymName = 'systemName';
    component.data = data;
    jest.spyOn(facade, 'deleteSystem');
    jest.spyOn(facade, 'updateSystemInfo');
    jest.spyOn(component, 'closeWindow');

    // Act
    component.deleteSystemCategory();

    // Assert
    expect(facade.deleteSystem).toHaveBeenCalledWith(
      GlobalConstants.DeleteSystem,
      component.data.msgSystemCategorymName
    );
    expect(facade.updateSystemInfo).toHaveBeenCalledWith(component.data.msgSystemCategorymName);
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
    expect(facade.deleteSystem).toHaveBeenCalledWith(
      GlobalConstants.DeleteSystem,
      component.data.msgSystemCategorymName
    );
    expect(updateSys).toHaveBeenCalled();
    expect(close).toHaveBeenCalled();
  });

  it('should call deleteSystemCategoryFacade.deleteSystem with result Success', () => {
    //Arrange
    component.windowType = GlobalConstants.Category;
    const data = new DeleteSystemCategory();
    data.msgSystemCategorymName = 'categoryName';
    component.data = data;
    component.systemName = 'systemName';
    jest.spyOn(component, 'deleteCategory');
    jest.spyOn(facade, 'deleteCategory').mockReturnValue(CategoryOptionsReturnCodes.Success);
    jest.spyOn(facade, 'updateSystemInfo');

    //Act
    component.deleteSystemCategory();

    //Assert
    expect(facade.updateSystemInfo).toHaveBeenCalledWith(data.msgSystemCategorymName);
    expect(component.closeWindow).toHaveBeenCalled();
  });

  it('should call deleteSystemCategoryFacade.deleteSystem with result CustomContent', () => {
    //Arrange
    component.windowType = GlobalConstants.Category;
    const data = new DeleteSystemCategory();
    data.msgSystemCategorymName = 'categoryName';
    component.data = data;
    component.systemName = 'systemName';
    jest.spyOn(component, 'deleteCategory');
    jest.spyOn(facade, 'deleteCategory').mockReturnValue(CategoryOptionsReturnCodes.CustomContent);

    //Act
    component.deleteSystemCategory();

    //Assert
    expect(component.showAlertMessage).toHaveBeenCalledWith(
      GlobalConstants.CustomContentDelete + data.msgSystemCategorymName + '... ' + GlobalConstants.CustomContent
    );
  });

  it('should call deleteSystemCategoryFacade.deleteSystem with result Error', () => {
    //Arrange
    component.windowType = GlobalConstants.Category;
    const data = new DeleteSystemCategory();
    data.msgSystemCategorymName = 'categoryName';
    component.data = data;
    component.systemName = 'systemName';
    jest.spyOn(component, 'deleteCategory');
    jest.spyOn(facade, 'deleteCategory').mockReturnValue(CategoryOptionsReturnCodes.Error);

    //Act
    component.deleteSystemCategory();

    //Assert
    expect(component.showAlertMessage).toHaveBeenCalledWith(GlobalConstants.ErrorCategoryOptions);
  });
});
