import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ModusWcDockedPanelContainerComponent, DockedPanelPosition } from './docked-panel-container.component';

@Component({
  template: `
    <fabui-docked-panel-container
      [position]="position"
      [panelSize]="panelSize"
      [isOpen]="isOpen"
      (openChange)="onOpenChange($event)"
    >
      <ng-template #toolbar>
        <div class="test-toolbar">Toolbar</div>
      </ng-template>
      <ng-template #panel>
        <div class="test-panel">Panel Content</div>
      </ng-template>
    </fabui-docked-panel-container>
  `,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ModusWcDockedPanelContainerComponent],
})
class TestHostComponent {
  position: DockedPanelPosition = 'right';
  panelSize = 374;
  isOpen = false;
  openChangeValue: boolean | null = null;

  onOpenChange(value: boolean): void {
    this.openChangeValue = value;
  }
}

describe('ModusWcDockedPanelContainerComponent', () => {
  let component: ModusWcDockedPanelContainerComponent;
  let fixture: ComponentFixture<ModusWcDockedPanelContainerComponent>;
  let hostComponent: TestHostComponent;
  let hostFixture: ComponentFixture<TestHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcDockedPanelContainerComponent, TestHostComponent],
    }).compileComponents();
  });

  describe('standalone component', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(ModusWcDockedPanelContainerComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should have default position of right', () => {
      expect(component.position()).toBe('right');
    });

    it('should have default panel size of 374', () => {
      expect(component.panelSize()).toBe(374);
    });

    it('should have animations disabled initially', () => {
      expect(component.animationsEnabled()).toBe(false);
    });

    it('should return correct toolbar position for each panel position', () => {
      expect(component.getToolbarPosition()).toBe('right-center');
    });

    it('should return correct toolbar orientation for horizontal positions', () => {
      expect(component.getToolbarOrientation()).toBe('vertical');
    });
  });

  describe('with host component', () => {
    beforeEach(() => {
      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges();
    });

    it('should render toolbar template', () => {
      const toolbarEl = hostFixture.nativeElement.querySelector('.test-toolbar');
      expect(toolbarEl).toBeTruthy();
    });

    it('should not render panel when closed', () => {
      const panelEl = hostFixture.nativeElement.querySelector('.test-panel');
      expect(panelEl).toBeFalsy();
    });

    it('should render panel when open', () => {
      hostComponent.isOpen = true;
      hostFixture.detectChanges();

      const panelEl = hostFixture.nativeElement.querySelector('.test-panel');
      expect(panelEl).toBeTruthy();
    });

    it('should apply position class to host', () => {
      const hostEl = hostFixture.nativeElement.querySelector('fabui-docked-panel-container');
      expect(hostEl.classList.contains('position-right')).toBe(true);
    });

    it('should change position class when position changes', () => {
      hostComponent.position = 'left';
      hostFixture.detectChanges();

      const hostEl = hostFixture.nativeElement.querySelector('fabui-docked-panel-container');
      expect(hostEl.classList.contains('position-left')).toBe(true);
      expect(hostEl.classList.contains('position-right')).toBe(false);
    });
  });

  describe('slide transform', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(ModusWcDockedPanelContainerComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should return 0 transform when open', () => {
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();

      expect(component.slideTransform()).toBe('translate(0, 0)');
    });

    it('should return positive X transform for right position when closed', () => {
      fixture.componentRef.setInput('position', 'right');
      fixture.componentRef.setInput('panelSize', 400);
      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      expect(component.slideTransform()).toBe('translateX(400px)');
    });

    it('should return negative X transform for left position when closed', () => {
      fixture.componentRef.setInput('position', 'left');
      fixture.componentRef.setInput('panelSize', 400);
      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      expect(component.slideTransform()).toBe('translateX(-400px)');
    });

    it('should return negative Y transform for top position when closed', () => {
      fixture.componentRef.setInput('position', 'top');
      fixture.componentRef.setInput('panelSize', 200);
      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      expect(component.slideTransform()).toBe('translateY(-200px)');
    });

    it('should return positive Y transform for bottom position when closed', () => {
      fixture.componentRef.setInput('position', 'bottom');
      fixture.componentRef.setInput('panelSize', 200);
      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      expect(component.slideTransform()).toBe('translateY(200px)');
    });
  });
});
