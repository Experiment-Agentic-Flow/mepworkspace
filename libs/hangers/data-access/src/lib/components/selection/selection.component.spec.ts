/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectionComponent } from './selection.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DistributionRouter } from '../../distribution-router';
import { RouterTestingModule } from '@angular/router/testing';
import { SelectionService } from './selection.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { Store, StoreModule } from '@ngrx/store';
import { hangersReducer } from '../../+state/hangers.reducer';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';

describe('SelectionComponent', () => {
  let component: SelectionComponent;
  let fixture: ComponentFixture<SelectionComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        RouterTestingModule,
        HttpClientTestingModule,
        StoreModule.forRoot({
          reducer: hangersReducer
        })
      ],
      declarations: [SelectionComponent],
      providers: [DistributionRouter, SelectionService, DotNetRequestMessageService, Store]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should send systems of selected elements selection', async () => {
    const event = {
      itemData: {
        ID: 'dummySelection'
      }
    };

    const requestHandler = TestBed.inject<DotNetRequestMessageService>(DotNetRequestMessageService);
    const expectedPromise = new Promise<any>(() =>{ result: { item1: 1; item2: 1 }});
    const requestHandlerSpy = spyOn(requestHandler, 'sendRequestAsync').and.returnValue(expectedPromise);
   
    const expectedResult = await expectedPromise;
    component.sendSelectionMethod(event);

    expect(requestHandlerSpy).toHaveBeenCalledTimes(1);
    expect(component.numberOfSelectedElements).toEqual(expectedResult.result.item1);
    expect(component.numberOfSelectedSystems).toEqual(expectedResult.result.item2);
  });

  it('should send selection', async () => {
    const event = {
      itemData: {
        ID: 'dummySelection'
      }
    };

    const requestHandler = TestBed.inject<DotNetRequestMessageService>(DotNetRequestMessageService);
    const expectedPromise = new Promise<any>(() =>{ result: { item1: 1; item2: 0 }});
    const requestHandlerSpy = spyOn(requestHandler, 'sendRequestAsync').and.returnValue(expectedPromise);
    
    const expectedResult = await expectedPromise;
    component.sendSelectionMethod(event);

    expect(requestHandlerSpy).toHaveBeenCalledTimes(1);
    expect(component.numberOfSelectedElements).toEqual(expectedResult.result.item1);
    expect(component.numberOfSelectedSystems).toEqual(expectedResult.result.item2);
  });

  it('should send selection and not dispatch valid selection', async () => {
    const event = {
      itemData: {
        ID: 'dummySelection'
      }
    };

    const requestHandler = TestBed.inject<DotNetRequestMessageService>(DotNetRequestMessageService);
    const expectedPromise = new Promise<any>(() => { result: { item1: 0; item2: 0 }});
    const requestHandlerSpy = spyOn(requestHandler, 'sendRequestAsync').and.returnValue(expectedPromise);

    const expectedResult = await expectedPromise;

    component.sendSelectionMethod(event);

    expect(requestHandlerSpy).toHaveBeenCalledTimes(1);
    expect(component.numberOfSelectedElements).toEqual(expectedResult.result.item1);
    expect(component.numberOfSelectedSystems).toEqual(expectedResult.result.item2);
  });

  it('should send no selection', () => {
    const event = {
      selectedItem: null
    };

    const expectedNumberOfSelectedElement = 0;
    const expectedNumberOfSelectedSystems = 0;
    const router = TestBed.inject<DistributionRouter>(DistributionRouter);
    const routerSpy = spyOn(router, 'onSelectionCommand');

    component.sendSelectionMethod(event);

    expect(routerSpy).toHaveBeenCalledTimes(0);
    expect(component.numberOfSelectedElements).toEqual(expectedNumberOfSelectedElement);
    expect(component.numberOfSelectedSystems).toEqual(expectedNumberOfSelectedSystems);
    expect(component.isSystemSelected).toEqual(false);
  });

  it('should get no response', () => {
    const event = {
      itemData: {
        ID: 'dummySelection'
      }
    };

    const requestHandler = TestBed.inject<DotNetRequestMessageService>(DotNetRequestMessageService);
    const expectedResult = new Promise<any>(() => null);
    const expectedNumberOfSelectedElement = 0;
    const expectedNumberOfSelectedSystems = 0;
    const requestHandlerSpy = spyOn(requestHandler, 'sendRequestAsync').and.returnValue(expectedResult);

    component.sendSelectionMethod(event);

    expect(requestHandlerSpy).toHaveBeenCalledTimes(1);
    expect(component.numberOfSelectedElements).toEqual(expectedNumberOfSelectedElement);
    expect(component.numberOfSelectedSystems).toEqual(expectedNumberOfSelectedSystems);
    expect(component.isSystemSelected).toEqual(false);
  });
});
