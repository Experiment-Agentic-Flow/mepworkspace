import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingListItemComponent } from './drawing-list-item.component';
import { Component, Input } from '@angular/core';
import { DrawingListModel } from '../drawing-list/drawing-list.model';

@Component({ selector: 'dx-text-box', template: '' })
class DxTextBoxStub {
  @Input()
  value;
}

describe('DrawingListItemComponent', () => {
  let component: DrawingListItemComponent;
  let fixture: ComponentFixture<DrawingListItemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        DrawingListItemComponent,
        DxTextBoxStub
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingListItemComponent);
    component = fixture.componentInstance;
    component.drawing = <DrawingListModel>{};
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
