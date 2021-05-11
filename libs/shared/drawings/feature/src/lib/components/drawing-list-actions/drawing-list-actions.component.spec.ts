import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingListActionsComponent } from './drawing-list-actions.component';

describe('DrawingListActionsComponent', () => {
  let component: DrawingListActionsComponent;
  let fixture: ComponentFixture<DrawingListActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DrawingListActionsComponent ]
    })
    .compileComponents();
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
