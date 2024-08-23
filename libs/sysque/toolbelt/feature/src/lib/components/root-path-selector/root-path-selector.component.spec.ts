/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RootPathSelectorComponent } from './root-path-selector.component';
import { CUSTOM_ELEMENTS_SCHEMA, EventEmitter } from '@angular/core';
import { ROOT_PATH_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/root-path-selector-facade-interface';
import { Subscription, of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

describe('RootPathSelectorComponent', () => {
  let component: RootPathSelectorComponent;
  let fixture: ComponentFixture<RootPathSelectorComponent>;
  let mockRootPathSelectorComponent: any;
  const mockRootPathSelectorFacade = {
    initializeRootPath: jest.fn(),
    setRootPath: jest.fn(),
    selectRootPath: jest.fn(),
  };

  beforeEach(async () => {
    mockRootPathSelectorComponent = {
      rootPathChanged: of(true)
    };
    await TestBed.configureTestingModule({
      declarations: [RootPathSelectorComponent],
      imports: [CommonModule, FormsModule],
      providers: [{ provide: ROOT_PATH_FACADE_TOKEN, useValue: mockRootPathSelectorFacade }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RootPathSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should unsubscribe on destroy', () => {
    const subscription: Subscription = new Subscription;
    component.isRootPathValueSubscription = subscription;
    const spy = jest.spyOn(subscription, "unsubscribe");
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });

  it('should handle storage event correctly', (done) => {
    const event = { key: 'rootPath', newValue: 'newRootPath' } as StorageEvent;
    component.handleStorageEvent(event);
    component.rootPath$.subscribe(value => {
      expect(value).toEqual(event.newValue);
      done();
    });
  });

  it('should not handle storage event if key is not rootPath', () => {
    const event = { key: 'otherKey', newValue: 'newRootPath' } as StorageEvent;
    component.handleStorageEvent(event);
    expect(component.rootPath$).not.toEqual(of(event.newValue));
  });

  it('should get root path correctly', () => {
    jest.spyOn(component.rootPathChanged, 'emit');
    const rootPathValue = 'rootPathValue';
    const selectRootPath = jest.spyOn(mockRootPathSelectorFacade, 'selectRootPath').mockReturnValue(of(rootPathValue));
    const detectChange = jest.spyOn(component.cdr, 'detectChanges');
    component.getRootPath();
    expect(component.rootPathChanged.emit).toHaveBeenCalledWith(true);
    expect(selectRootPath).toHaveBeenCalled();
    expect(detectChange).toHaveBeenCalled();
  });

  it('should emit valueChanged event when onValueChanged is called', () => {
    const event = 'event';
    component.valueChanged = new EventEmitter<any>();
    const emitSpy = jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged(event);
    expect(emitSpy).toHaveBeenCalledWith(event);
  });

    //#region manage mode styling tests
    it('should have the rp-txt-1-manage-mode class when in manage mode', () => {
      component.manageMode = true;
      fixture.detectChanges();
      const element = fixture.debugElement.query(By.css('.rp-txt-1'));
      expect(element).toBeTruthy();
      const className = element.nativeElement.className;
      expect(className).toContain('rp-txt-1-manage-mode');
      //assert default values because Jest doesn't seem to be able to get the computed styles
      const width = window.getComputedStyle(element.nativeElement).width;
      expect(width).toEqual('');
    });
  
    it('should not have the rp-txt-1-manage-mode class when not in manage mode', () => {
      component.manageMode = false;
      fixture.detectChanges();
      const element = fixture.debugElement.query(By.css('.rp-txt-1'));
      expect(element).toBeTruthy();
      const className = element.nativeElement.className;
      expect(className).toContain('rp-txt-1');
      expect(className).not.toContain('rp-txt-1-manage-mode');
      //assert default values because Jest doesn't seem to be able to get the computed styles
      const width = window.getComputedStyle(element.nativeElement).width;
      expect(width).toEqual('');
      const justifyContent = window.getComputedStyle(element.nativeElement).justifyContent;
      expect(justifyContent).toEqual('');
      const alignItems = window.getComputedStyle(element.nativeElement).alignItems;
      expect(alignItems).toEqual('');
      const gap = window.getComputedStyle(element.nativeElement).gap;
      expect(gap).toEqual('');
      const display = window.getComputedStyle(element.nativeElement).display;
      expect(display).toEqual('block');
    });
  
    it('should have the rp-txt-2-manage-mode class when in manage mode', () => {
      component.manageMode = true;
      fixture.detectChanges();
      const element = fixture.debugElement.query(By.css('.rp-txt-2'));
      expect(element).toBeTruthy();
      const className = element.nativeElement.className;
      expect(className).toContain('rp-txt-2-manage-mode');
      //assert default values because Jest doesn't seem to be able to get the computed styles
      const width = window.getComputedStyle(element.nativeElement).width;
      expect(width).toEqual('');
    });
  
    it('should not have the rp-txt-2-manage-mode class when not in manage mode', () => {
      component.manageMode = false;
      fixture.detectChanges();
      const element = fixture.debugElement.query(By.css('.rp-txt-2'));
      expect(element).toBeTruthy();
      const className = element.nativeElement.className;
      expect(className).toContain('rp-txt-2');
      expect(className).not.toContain('rp-txt-2-manage-mode');
      //assert default values because Jest doesn't seem to be able to get the computed styles
      const width = window.getComputedStyle(element.nativeElement).width;
      expect(width).toEqual('');
      const height = window.getComputedStyle(element.nativeElement).height;
      expect(height).toEqual('');
      const position = window.getComputedStyle(element.nativeElement).position;
      expect(position).toEqual('');
      const borderRight = window.getComputedStyle(element.nativeElement).borderRight;
      expect(borderRight).toEqual('');
      const backgroundColor = window.getComputedStyle(element.nativeElement).backgroundColor;
      expect(backgroundColor).toEqual('');
    });
    //#endregion manage mode styling tests
});