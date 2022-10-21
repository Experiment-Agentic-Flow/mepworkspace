/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DataSharingService } from '../../services/data-sharing-service';

import { InsightsReconsiderComponent } from './insights-reconsider.component';
import { BehaviorSubject } from 'rxjs';
import { DataSharingComponent } from '../data-sharing/data-sharing.component';

describe('InsightsReconsiderComponent', () => {
  let component: InsightsReconsiderComponent;
  let fixture: ComponentFixture<InsightsReconsiderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [DataSharingService],
      declarations: [InsightsReconsiderComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InsightsReconsiderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('reconsider', () => {
    const spy = spyOn(component as any, 'create');

    component.reconsider();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('AfterViewInit', () => {
    const spy = spyOn(component as any, 'create');
    (component as any).dataSharingService.showModalSubject = new BehaviorSubject(true);

    component.ngAfterViewInit();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('create', () => {
    const factory = { factory: {} };
    const componentRef = {
      instance: {
        accepted: true,
        consent: new BehaviorSubject(false),
      },
    };
    spyOn(component.container, 'clear');
    spyOn((component as any).resolver, 'resolveComponentFactory').and.returnValue(factory);
    spyOn(component.container, 'createComponent').and.returnValue(componentRef);
    spyOn((component as any).dataSharingService.consent, 'next');

    component.create(true);

    expect(component.container.clear).toHaveBeenCalledTimes(2);
    expect((component as any).resolver.resolveComponentFactory).toHaveBeenCalledTimes(1);
    expect((component as any).resolver.resolveComponentFactory).toHaveBeenCalledWith(DataSharingComponent);
    expect(component.container.createComponent).toHaveBeenCalledTimes(1);
    expect(component.container.createComponent).toHaveBeenCalledWith(factory);
    expect(componentRef.instance.accepted).toEqual(true);
    expect((component as any).dataSharingService.consent.next).toHaveBeenCalledTimes(1);
    expect((component as any).dataSharingService.consent.next).toHaveBeenCalledWith(false);
  });
});
