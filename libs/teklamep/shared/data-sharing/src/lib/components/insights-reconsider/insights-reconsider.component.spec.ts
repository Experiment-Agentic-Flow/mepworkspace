/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BsModalService } from 'ngx-bootstrap/modal';
import { DataSharingService } from '../../services/data-sharing-service';
import { ModalService } from '../../services/modal.service';
import { MockModalService } from '../../services/modal.service.mock';

import { InsightsReconsiderComponent } from './insights-reconsider.component';

describe('InsightsReconsiderComponent', () => {
  let component: InsightsReconsiderComponent;
  let fixture: ComponentFixture<InsightsReconsiderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        DataSharingService,
        BsModalService,
        {
          provide: ModalService,
          useClass: MockModalService,
        },
      ],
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
    const spy = spyOn((component as any).dataSharingService, 'showModal');

    component.reconsider();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
