/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FittingPrioritizationComponent } from './fitting-prioritization.component';
import {
  FITTING_PRIORITIZATION_FACADE_TOKEN,
  IFittingPrioritizationFacade,
} from '../../../../../data-access/src/lib/domain/facades-models/fitting-prioritization-facade-interface';
import { of } from 'rxjs';
import { DxoItemDraggingModule } from 'devextreme-angular/ui/nested';
import { DxButtonModule, DxListModule, DxMenuModule } from 'devextreme-angular';

describe('FittingPrioritizationComponent', () => {
  let component: FittingPrioritizationComponent;
  let fixture: ComponentFixture<FittingPrioritizationComponent>;

  let facade: IFittingPrioritizationFacade;
  facade = {} as IFittingPrioritizationFacade;
  facade.closeWindow = jest.fn().mockReturnValue(of(true));
  facade.windowResize = jest.fn();
  facade.getState = jest.fn().mockReturnValue(of({}));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DxoItemDraggingModule, DxButtonModule, DxListModule, DxMenuModule],
      declarations: [FittingPrioritizationComponent],
      providers: [{ provide: FITTING_PRIORITIZATION_FACADE_TOKEN, useValue: facade }],
    }).compileComponents();

    fixture = TestBed.createComponent(FittingPrioritizationComponent);
    component = fixture.componentInstance;
    jest.useFakeTimers();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close the window', () => {
    component.closeWindow();

    expect(facade.closeWindow).toHaveBeenCalled();
  });
});
