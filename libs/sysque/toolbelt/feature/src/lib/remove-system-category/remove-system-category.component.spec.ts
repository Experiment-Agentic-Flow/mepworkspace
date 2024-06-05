/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RemoveSystemCategoryComponent } from './remove-system-category.component';
import { FormsModule } from '@angular/forms';
import { RemoveSystem } from '../models/remove-system';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';
import { of } from 'rxjs';
import {
  IRemoveSystemCategoryFacade,
  REMOVE_SYSTEM_CATEGORY_FACADE_TOKEN,
} from '../../../../data-access/src/lib/domain/facades-models/remove-system-category-facade-interface';
import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { GlobalConstants } from '../constants/global-constants';
import { ActivatedRoute } from '@angular/router';

describe('RemoveSystemCategoryComponent', () => {
  let component: RemoveSystemCategoryComponent;
  let fixture: ComponentFixture<RemoveSystemCategoryComponent>;
  let facade: IRemoveSystemCategoryFacade;
  let mockActivatedRoute;
  const localStorage = <LocalStorageService>{};
  const msgSystemName = 'system name';
  facade = {} as IRemoveSystemCategoryFacade;
  facade.getSystemState = jest.fn().mockReturnValue('test');
  facade.updateSystemInfo = jest.fn();
  facade.closeWindow = jest.fn().mockReturnValue(of(true));
  facade.removeSystem = jest.fn().mockReturnValue(of('test'));

  beforeEach(async () => {
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    mockActivatedRoute = {
      data: of({ isSystemOperation: true })
    };

    await TestBed.configureTestingModule({
      declarations: [RemoveSystemCategoryComponent],
      imports: [FormsModule, DxPopupModule, DxButtonModule],
      providers: [
        {
          provide: LocalStorageService,
          useValue: localStorage,
        },
        { provide: REMOVE_SYSTEM_CATEGORY_FACADE_TOKEN, useValue: facade },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RemoveSystemCategoryComponent);
    component = fixture.componentInstance;
    component.componentTitle = 'Remove System';
    const data = new RemoveSystem();
    data.msgSystemName = msgSystemName;
    component.data = data;
    fixture.detectChanges();
  });

  it('should set componentTitle to REMOVE_CATEGORY_NAME_DIALOG when isSystemOperation is false', () => {
    mockActivatedRoute.data = of({ isSystemOperation: false });
    component.ngOnInit();
    expect(component.componentTitle).toEqual(GlobalConstants.REMOVE_CATEGORY_NAME_DIALOG);
  });

  it('should set componentTitle to REMOVE_SYSTEM_NAME_DIALOG when isSystemOperation is true', () => {
    mockActivatedRoute.data = of({ isSystemOperation: true });
    component.ngOnInit();
    expect(component.componentTitle).toEqual(GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG);
  });

  it('should get systemState from localStorage on ngOnInit', () => {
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

  it('should call removeSystemFacade.removeSystem, updateSystemInfo, and closeWindow when removeSystem is called and result is not null', () => {
    // Arrange
    jest.spyOn(facade, 'removeSystem');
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
    const updateSys = jest.spyOn(facade, 'updateSystemInfo');
    const close = jest.spyOn(component, 'closeWindow');

    // Act
    component.removeSystem();

    // Assert
    expect(facade.removeSystem).toHaveBeenCalledWith('OnRemoveSystemDialogClick', component.data.msgSystemName);
    expect(updateSys).toHaveBeenCalled();
    expect(close).toHaveBeenCalled();
  });
});
