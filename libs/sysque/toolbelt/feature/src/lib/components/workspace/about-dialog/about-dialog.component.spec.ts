/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { AboutDialogComponent } from './about-dialog.component';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { CommonModule } from '@angular/common';
import { DxButtonComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ABOUT_DIALOG_FACADE_TOKEN, IAboutDialogFacade } from '../../../../../../data-access/src/lib/domain/facades-models/about-dialog-facade-interface';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { DxoSeriesTemplateComponent } from 'devextreme-angular/ui/nested';

describe('AboutDialogComponent', () => {
  let component: AboutDialogComponent;
  let mockAboutDialogFacade: jest.Mocked<IAboutDialogFacade>;
  let acrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;

  beforeEach(async () => {
    mockAboutDialogFacade = {
      closeWindow: jest.fn(),
      getUserData: jest.fn().mockReturnValue(of({ item1: 'testuser@trimble.com', item2: '2.0.0' })),
      openUrl: jest.fn().mockReturnValue(of(null)),
    };

    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;
  
    await TestBed.configureTestingModule({
      declarations: [AboutDialogComponent, MockComponent(DxButtonComponent), MockComponent(DxoSeriesTemplateComponent)],
      imports: [SysqueFrameModule, CommonModule],
      providers: [
          { provide: ABOUT_DIALOG_FACADE_TOKEN, useValue: mockAboutDialogFacade },
          { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    const fixture = TestBed.createComponent(AboutDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default values', () => {
    expect(component.data.companyName).toEqual('Trimble Inc.');
    expect(component.data.copyrights).toEqual('© Copyright 2025, Trimble Inc.');
    expect(component.data.productName).toEqual('SysQue Electrical');
    expect(component.version).toEqual('2.0.0');
  });

  it('should close window and emit close event', () => {
    const closeSpy = jest.spyOn(component.close, 'emit');
    component.closeWindow();
    expect(mockAboutDialogFacade.closeWindow).toHaveBeenCalled();
    expect(closeSpy).toHaveBeenCalled();
    expect(acrylicSurfaceService.hide).toHaveBeenCalled();
  });

  it('should get initial data and update userEmail and version', (done) => {
    const mockResponse = { item1: 'testuser@trimble.com', item2: '2.0.0' };
    mockAboutDialogFacade.getUserData.mockReturnValue(of(mockResponse));
    component.getInitialData();
    setTimeout(() => {
      expect(component.userEmail).toEqual('testuser@trimble.com');
      expect(component.version).toEqual('2.0.0');
      done();
    });
  });

  it('should not update userEmail and version if response is null', (done) => {
    mockAboutDialogFacade.getUserData.mockReturnValue(of(null));
    component.getInitialData();
    setTimeout(() => {
      expect(component.userEmail).toEqual('testuser@trimble.com');
      expect(component.version).toEqual('2.0.0');
      done();
    });
  });

  it('should call the aboutDialogFacade.openUrl method with the specified URL', () => {
    const url = 'https://example.com';
    const openUrlSpy = jest.spyOn(mockAboutDialogFacade, 'openUrl');
    component.openUrl(url);
    expect(openUrlSpy).toHaveBeenCalledWith(url);
  });   
});
