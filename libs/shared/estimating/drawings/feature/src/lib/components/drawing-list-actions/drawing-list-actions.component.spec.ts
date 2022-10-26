import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import {
  DxCheckBoxTestDoubleComponent,
  DxButtonTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { NgSelectModule } from '@ng-select/ng-select';
import { MockModule } from 'ng-mocks';

import { DrawingListActionsComponent } from './drawing-list-actions.component';

describe('DrawingListActionsComponent', () => {
  let component: DrawingListActionsComponent;
  let fixture: ComponentFixture<DrawingListActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule, MockModule(NgSelectModule)],
      declarations: [DxCheckBoxTestDoubleComponent, DxButtonTestDoubleComponent, DrawingListActionsComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingListActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call closeActionPanel', () => {
    const closeActionPanel = spyOn(component.cancelDrawingListPanel, 'emit');
    component.closeActionPanel();
    expect(closeActionPanel).toHaveBeenCalled();
  });
});
