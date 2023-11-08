/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApplyIdComponent } from './apply-id.component';
import { SysQueSharedUiModule } from '../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { FormsModule } from '@angular/forms';
import { DxButtonModule } from 'devextreme-angular';
import { ApplyIdInfo } from '../../../models/apply-id-model';

describe('ApplyIdComponent', () => {
  let component: ApplyIdComponent;
  let fixture: ComponentFixture<ApplyIdComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ApplyIdComponent],
      imports: [SysQueSharedUiModule, FormsModule, DxButtonModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ApplyIdComponent);
    component = fixture.componentInstance;
    component.data = new ApplyIdInfo();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  
  it('should disable the apply button if the id is empty', () => {
    component.id = '';
    component.validateApplyButton();
    expect(component.isApplyButtonDisabled).toBe(true);
  });

  it('should disable the apply button if the id is white space', () => {
    component.id = ' ';
    component.validateApplyButton();
    expect(component.isApplyButtonDisabled).toBe(true);
  });

  it('should disable the apply button if the id is null', () => {
    component.id = null;
    component.validateApplyButton();
    expect(component.isApplyButtonDisabled).toBe(true);
  });

  it('should log a message to the console when applyId is called', () => {
    const consoleSpy = jest.spyOn(console, 'log');
    component.applyId();
    expect(consoleSpy).toHaveBeenCalledWith('applyConduitId');
  });

  
  it('should emit the close event and set the visible property to false', () => {
    jest.spyOn(component.close, 'emit');
    component.visible = true;
    component.closeWindow();
    expect(component.visible).toBe(false);
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should call the validateApplyButton method', () => {
    jest.spyOn(component, 'validateApplyButton');
    component.onUserInputChanged();
    expect(component.validateApplyButton).toHaveBeenCalled();
  });
});
