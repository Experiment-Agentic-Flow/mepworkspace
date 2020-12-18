/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectionComponent } from './selection.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DistributionRouter } from '../../distribution-router';
import { RouterTestingModule } from '@angular/router/testing';
import { SelectionService } from './selection.service';

describe('SelectionComponent', () => {
  let component: SelectionComponent;
  let fixture: ComponentFixture<SelectionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, RouterTestingModule],
      declarations: [SelectionComponent],
      providers: [DistributionRouter, SelectionService]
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

  // it('should send selection', () => {
  //   const event = {
  //     value: 'dummy'
  //   };

  //   const expectedNumberOfSelectedElement = 1;
  //   const router = TestBed.inject<DistributionRouter>(DistributionRouter);
  //   const routerSpy = spyOn(router, 'onSelectionCommand').and.returnValue(expectedNumberOfSelectedElement);

  //   component.sendSelectionMethod(event);

  //   expect(routerSpy).toHaveBeenCalledTimes(1);
  //   expect(component.numberOfSelectedElements).toEqual("1");
  // });

  // it('should send no selection', () => {
  //   const event = {
  //     value: null
  //   };

  //   const expectedNumberOfSelectedElement = 1;
  //   const router = TestBed.inject<DistributionRouter>(DistributionRouter);
  //   const routerSpy = spyOn(router, 'onSelectionCommand');

  //   component.sendSelectionMethod(event);

  //   expect(routerSpy).toHaveBeenCalledTimes(0);
  //   expect(component.numberOfSelectedElements).toEqual("0");
  // });
});
