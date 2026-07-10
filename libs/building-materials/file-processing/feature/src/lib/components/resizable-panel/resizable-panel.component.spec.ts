import { ComponentFixture, TestBed } from '@angular/core/testing';
import { outputToObservable } from '@angular/core/rxjs-interop';
import { MepResizablePanelComponent } from './resizable-panel.component';

describe('MepResizablePanelComponent', () => {
  let component: MepResizablePanelComponent;
  let fixture: ComponentFixture<MepResizablePanelComponent>;

  function createComponent(): void {
    fixture = TestBed.createComponent(MepResizablePanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [MepResizablePanelComponent],
    }).compileComponents();
  });

  it('should create', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  describe('default input values', () => {
    it('should default width to 580', () => {
      createComponent();

      expect(component.width()).toBe(580);
    });

    it('should default minWidth to 576', () => {
      createComponent();

      expect(component.minWidth()).toBe(576);
    });

    it('should default maxWidth to 960', () => {
      createComponent();

      expect(component.maxWidth()).toBe(960);
    });
  });

  describe('input bindings', () => {
    it('should reflect custom width when width input is set', () => {
      createComponent();

      fixture.componentRef.setInput('width', 720);

      expect(component.width()).toBe(720);
    });

    it('should reflect custom minWidth when minWidth input is set', () => {
      createComponent();

      fixture.componentRef.setInput('minWidth', 400);

      expect(component.minWidth()).toBe(400);
    });

    it('should reflect custom maxWidth when maxWidth input is set', () => {
      createComponent();

      fixture.componentRef.setInput('maxWidth', 1200);

      expect(component.maxWidth()).toBe(1200);
    });
  });

  describe('widthChange output', () => {
    it('should emit widthChange with the new width when onResizeEnd is called with a defined width', () => {
      createComponent();
      let emittedValue: number | undefined;
      outputToObservable(component.widthChange).subscribe((v) => (emittedValue = v));

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (component as any).onResizeEnd({ width: 720 });

      expect(emittedValue).toBe(720);
    });

    it('should not emit widthChange when onResizeEnd is called with width as undefined', () => {
      createComponent();
      let emitCount = 0;
      outputToObservable(component.widthChange).subscribe(() => emitCount++);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (component as any).onResizeEnd({ width: undefined });

      expect(emitCount).toBe(0);
    });

    it('should not emit widthChange when onResizeEnd is called with no width property', () => {
      createComponent();
      let emitCount = 0;
      outputToObservable(component.widthChange).subscribe(() => emitCount++);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (component as any).onResizeEnd({});

      expect(emitCount).toBe(0);
    });
  });
});
