import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CanvasLayoutComponent } from './canvas-layout.component';

describe('CanvasLayoutComponent', () => {
  let component: CanvasLayoutComponent;
  let fixture: ComponentFixture<CanvasLayoutComponent>;

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(CanvasLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('onLeftPanelCloseClick', () => {
    it('should emit leftPanelClose', () => {
      createComponent();
      spyOn(component.leftPanelClose, 'emit');

      component.onLeftPanelCloseClick();

      expect(component.leftPanelClose.emit).toHaveBeenCalled();
    });
  });
});
