/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectionComponent } from './selection.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DistributionRouter } from '../../distribution-router';
import { RouterTestingModule } from '@angular/router/testing';
import { SelectionService } from './selection.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DotNetRequestMessageService } from 'web-browser-bridge';

describe('SelectionComponent', () => {
  let component: SelectionComponent;
  let fixture: ComponentFixture<SelectionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, RouterTestingModule, HttpClientTestingModule],
      declarations: [SelectionComponent],
      providers: [DistributionRouter, SelectionService, DotNetRequestMessageService]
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

  it('should send selection', () => {
    const event = {
      selectedItem: {
        ID: 'dummySelection'
      }
    };

    const requestHandler = TestBed.inject<DotNetRequestMessageService>(DotNetRequestMessageService);
    const expectedResult = { result: '1' };
    const requestHandlerSpy = spyOn(requestHandler, 'sendRequest').and.returnValue(expectedResult);

    component.sendSelectionMethod(event);

    expect(requestHandlerSpy).toHaveBeenCalledTimes(1);
    expect(component.numberOfSelectedElements).toEqual('1');
  });

  it('should send no selection', () => {
    const event = {
      selectedItem: null
    };

    const expectedNumberOfSelectedElement = '0';
    const router = TestBed.inject<DistributionRouter>(DistributionRouter);
    const routerSpy = spyOn(router, 'onSelectionCommand');

    component.sendSelectionMethod(event);

    expect(routerSpy).toHaveBeenCalledTimes(0);
    expect(component.numberOfSelectedElements).toEqual(expectedNumberOfSelectedElement);
  });
});
