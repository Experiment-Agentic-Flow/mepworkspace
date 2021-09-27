/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { MessageBoxComponent } from './message-box.component';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';

describe('MessageBoxComponent', () => {
  let component: MessageBoxComponent;
  let fixture: ComponentFixture<MessageBoxComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [MessageBoxComponent],
      imports: [TeklamepSharedButtonModule]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MessageBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit the confirmation event with true', () => {
    spyOn(component.confirmationClick, 'emit');

    component.confirmClick();

    expect(component.confirmationClick.emit).toHaveBeenCalledWith(true);
  });

  it('should emit the confirmation event with false', () => {
    spyOn(component.confirmationClick, 'emit');

    component.closeClick();

    expect(component.confirmationClick.emit).toHaveBeenCalledWith(false);
  });
});
