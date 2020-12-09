import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';

import { TakeoffAddCustomItemComponent } from './takeoff-add-custom-item.component';

describe('TakeoffAddCustomItemComponent', () => {
  let component: TakeoffAddCustomItemComponent;
  let fixture: ComponentFixture<TakeoffAddCustomItemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffAddCustomItemComponent],
      imports: [ReactiveFormsModule]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('add custom item side panel', () => {
    it('should emit true when closePanel is called', () => {
      spyOn(component.closeEvent, 'emit');

      component.closePanel();

      expect(component.closeEvent.emit).toHaveBeenCalledWith(true);
    });

    it('should set isPanelOpen to false when closePanel is called', () => {
      component.isPanelOpen = true;

      component.closePanel();

      expect(component.isPanelOpen).toBe(false);
    });
  });
});
