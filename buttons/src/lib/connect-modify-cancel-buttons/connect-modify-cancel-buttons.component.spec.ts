/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { ConnectModifyCancelButtonsComponent } from './connect-modify-cancel-buttons.component';
import { HttpClientModule } from '@angular/common/http';
import { TranslocoModule } from '@ngneat/transloco';

describe('ConnectModifyCancelButtonsComponent', () => {
  let component: ConnectModifyCancelButtonsComponent;
  let fixture: ComponentFixture<ConnectModifyCancelButtonsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ ConnectModifyCancelButtonsComponent ],
      imports: [DxButtonModule, HttpClientModule, TranslocoModule]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConnectModifyCancelButtonsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
