/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RootPathSelectorComponent } from './root-path-selector.component';
import { EventEmitter } from '@angular/core';
import { provideMockStore } from '@ngrx/store/testing';
import { ROOT_PATH_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/root-path-selector-facade-interface';
import { Subscription, of } from 'rxjs';

describe('RootPathSelectorComponent', () => {
  let component: RootPathSelectorComponent;
  let fixture: ComponentFixture<RootPathSelectorComponent>;
  const mockRootPathSelectorFacade = {
    initializeRootPath: jest.fn(),
    setRootPath: jest.fn(),
    selectRootPath: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RootPathSelectorComponent],
      imports: [],
      providers: [
        provideMockStore({}),
        { provide: ROOT_PATH_FACADE_TOKEN, useValue: mockRootPathSelectorFacade }],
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
    const rootPathValue = 'rootPathValue';
    const selectRootPath = jest.spyOn(mockRootPathSelectorFacade, 'selectRootPath').mockReturnValue(rootPathValue);
    const detectChange = jest.spyOn(component.cdr, 'detectChanges');
    component.getRootPath();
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
});