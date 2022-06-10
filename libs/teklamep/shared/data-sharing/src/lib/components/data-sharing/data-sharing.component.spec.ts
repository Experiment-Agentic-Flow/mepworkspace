/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DataSharingComponent } from './data-sharing.component';
import { using } from 'jasmine-test-cases';

describe('DataSharingComponent', () => {
  let component: DataSharingComponent;
  let fixture: ComponentFixture<DataSharingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DataSharingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DataSharingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using.cases(
    false,
    true
  ).it('submit', (consentAccepted) => {
    spyOn(component.consent, 'emit');
    component.accepted = consentAccepted;

    component.submit();

    expect(component.consent.emit).toHaveBeenCalledWith(consentAccepted);
  });

  it('close', () => {
    spyOn(component.consent, 'emit');

    component.close();

    expect(component.consent.emit).toHaveBeenCalledWith(false);
  });
});
