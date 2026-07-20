/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddFittingPopupComponent } from './add-fitting-popup.component';
import { of } from 'rxjs';
import { AddFittingModeComponent } from '../add-fitting-mode';
import { ManageModeComponent } from '../manage-mode';
import {
  ADD_FITTING_POPUP_FACADE_TOKEN,
  IAddFittingPopupFacade,
} from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/add-fitting-popup-facade-interface';
import { CommonModule } from '@angular/common';
import { AcrylicSurfaceService } from '../../acrylic-surface/acrylic-surface.service';
import { MockComponent } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { SysQuePopupComponent } from '../../../../../../shared/ui/src/lib/components/sysque-frame';

describe('AddFittingPopupComponent', () => {
  let component: AddFittingPopupComponent;
  let fixture: ComponentFixture<AddFittingPopupComponent>;
  let facadeMock: Partial<IAddFittingPopupFacade>;
  let acrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;

  beforeEach(async () => {
    facadeMock = {
      InitializeSystemInfo: jest.fn(),
      selectManageMode: jest.fn().mockReturnValue(of(false)),
      setManageModeAction: jest.fn(),
      sendClosePopupAction: jest.fn(),
      sendClosePopupActionForManageMode: jest.fn(),
    };

    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    await TestBed.configureTestingModule({
      declarations: [
        AddFittingPopupComponent,
        MockComponent(SysQuePopupComponent),
        MockComponent(AddFittingModeComponent),
        MockComponent(ManageModeComponent),
      ],
      imports: [CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: ADD_FITTING_POPUP_FACADE_TOKEN, useValue: facadeMock },
        { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AddFittingPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default values and call InitializeSystemInfo on init', () => {
    expect(component.componentTitle).toEqual('Add Fittings');
    expect(facadeMock.InitializeSystemInfo).toHaveBeenCalled();
    expect(facadeMock.selectManageMode).toHaveBeenCalled();
  });

  it('should set isManageMode based on facade selectManageMode observable', (done) => {
    component.isManageMode$.subscribe((isManageMode) => {
      expect(isManageMode).toBe(false);
      expect(component.isManageMode).toBe(isManageMode);
      done();
    });
  });

  it('should call setManageModeAction with false when onDoneClick is called in manage mode', () => {
    component.isManageMode = true;
    component.onDoneClick();
    expect(facadeMock.setManageModeAction).toHaveBeenCalledWith(false);
  });

  it('should call sendClosePopupAction when onDoneClick is called not in manage mode', () => {
    component.isManageMode = false;
    component.onDoneClick();
    expect(facadeMock.sendClosePopupAction).toHaveBeenCalled();
  });

  it('should call sendClosePopupActionForManageMode with false when onManageModeDoneClick is called', () => {
    component.onManageModeDoneClick();
    expect(facadeMock.sendClosePopupActionForManageMode).toHaveBeenCalledWith(false);
  });

  it('should unsubscribe from isManageModeSubscription on destroy', () => {
    const unsubscribeSpy = jest.spyOn(component.isManageModeSubscription, 'unsubscribe');
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should call acrylicSurfaceService.hide() when onDoneClick is executed if isManageMode === false', () => {
    component.isManageMode = false;
    component.onDoneClick();

    expect(acrylicSurfaceService.hide).toHaveBeenCalled();
  });

  it('should not call acrylicSurfaceService.hide() when onDoneClick is executed if isManageMode === true', () => {
    component.isManageMode = true;
    component.onDoneClick();

    expect(acrylicSurfaceService.hide).not.toHaveBeenCalled();
  });
});
