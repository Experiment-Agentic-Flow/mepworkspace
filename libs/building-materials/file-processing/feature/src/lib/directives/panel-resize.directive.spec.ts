import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { PanelResizeDirective } from './panel-resize.directive';

@Component({
  template: `
    <div
      mepPanelResize
      [startWidth]="startWidth()"
      [minWidth]="minWidth()"
      [maxWidth]="maxWidth()"
      (widthChange)="onWidthChange($event)"
    ></div>
  `,
  imports: [PanelResizeDirective],
})
class TestHostComponent {
  readonly startWidth = signal(580);
  readonly minWidth = signal(400);
  readonly maxWidth = signal(900);
  lastWidth: number | null = null;
  onWidthChange(w: number): void {
    this.lastWidth = w;
  }
}

describe('PanelResizeDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;
  let directive: PanelResizeDirective;

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();

    directive = fixture.debugElement.query(By.directive(PanelResizeDirective)).injector.get(PanelResizeDirective);
  });

  afterEach(() => {
    (directive as any).onMouseUp();
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  });

  it('should create the directive', () => {
    expect(directive).toBeTruthy();
  });

  describe('onMouseDown()', () => {
    let addEventListenerSpy: jest.SpyInstance;

    beforeEach(() => {
      addEventListenerSpy = jest.spyOn(document, 'addEventListener');
    });

    afterEach(() => {
      addEventListenerSpy.mockRestore();
    });

    it('should prevent default and set isResizing to true', () => {
      const event = { preventDefault: jest.fn(), clientX: 300 } as unknown as MouseEvent;

      directive.onMouseDown(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect((directive as any).isResizing).toBe(true);
    });

    it('should record _startX and capture startWidth input as _startWidth', () => {
      host.startWidth.set(620);
      fixture.detectChanges();
      const event = { preventDefault: jest.fn(), clientX: 350 } as unknown as MouseEvent;

      directive.onMouseDown(event);

      expect((directive as any)._startX).toBe(350);
      expect((directive as any)._startWidth).toBe(620);
    });

    it('should set body cursor to ew-resize and userSelect to none', () => {
      directive.onMouseDown({ preventDefault: jest.fn(), clientX: 300 } as unknown as MouseEvent);

      expect(document.body.style.cursor).toBe('ew-resize');
      expect(document.body.style.userSelect).toBe('none');
    });

    it('should add mousemove and mouseup listeners on document', () => {
      directive.onMouseDown({ preventDefault: jest.fn(), clientX: 300 } as unknown as MouseEvent);

      expect(addEventListenerSpy).toHaveBeenCalledWith('mousemove', (directive as any).mouseMoveBound);
      expect(addEventListenerSpy).toHaveBeenCalledWith('mouseup', (directive as any).mouseUpBound);
    });
  });

  describe('onMouseMove()', () => {
    afterEach(() => {
      (directive as any).onMouseUp();
    });

    it('should do nothing when isResizing is false', () => {
      (directive as any).onMouseMove({ clientX: 200 } as MouseEvent);

      expect(host.lastWidth).toBeNull();
    });

    it('should emit increased width when dragging left (delta positive)', () => {
      directive.onMouseDown({ preventDefault: jest.fn(), clientX: 300 } as unknown as MouseEvent);
      // startX=300, startWidth=580, drag to 200 → delta=100 → newWidth=680
      (directive as any).onMouseMove({ clientX: 200 } as MouseEvent);

      expect(host.lastWidth).toBe(680);
    });

    it('should emit decreased width when dragging right (delta negative)', () => {
      directive.onMouseDown({ preventDefault: jest.fn(), clientX: 300 } as unknown as MouseEvent);
      // startX=300, startWidth=580, drag to 400 → delta=-100 → newWidth=480
      (directive as any).onMouseMove({ clientX: 400 } as MouseEvent);

      expect(host.lastWidth).toBe(480);
    });

    it('should clamp to minWidth (400) when dragging too far right', () => {
      directive.onMouseDown({ preventDefault: jest.fn(), clientX: 300 } as unknown as MouseEvent);
      // startX=300, startWidth=580, drag to 500 → delta=-200 → newWidth=380, clamped to 400
      (directive as any).onMouseMove({ clientX: 500 } as MouseEvent);

      expect(host.lastWidth).toBe(400);
    });

    it('should clamp to maxWidth (900) when dragging too far left', () => {
      directive.onMouseDown({ preventDefault: jest.fn(), clientX: 300 } as unknown as MouseEvent);
      // startX=300, startWidth=580, drag to -200 → delta=500 → newWidth=1080, clamped to 900
      (directive as any).onMouseMove({ clientX: -200 } as MouseEvent);

      expect(host.lastWidth).toBe(900);
    });
  });

  describe('onMouseUp()', () => {
    let removeEventListenerSpy: jest.SpyInstance;

    beforeEach(() => {
      removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');
    });

    afterEach(() => {
      removeEventListenerSpy.mockRestore();
    });

    it('should set isResizing to false', () => {
      directive.onMouseDown({ preventDefault: jest.fn(), clientX: 300 } as unknown as MouseEvent);

      (directive as any).onMouseUp();

      expect((directive as any).isResizing).toBe(false);
    });

    it('should remove mousemove and mouseup listeners from document', () => {
      directive.onMouseDown({ preventDefault: jest.fn(), clientX: 300 } as unknown as MouseEvent);

      (directive as any).onMouseUp();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('mousemove', (directive as any).mouseMoveBound);
      expect(removeEventListenerSpy).toHaveBeenCalledWith('mouseup', (directive as any).mouseUpBound);
    });

    it('should reset body cursor and userSelect to empty string', () => {
      directive.onMouseDown({ preventDefault: jest.fn(), clientX: 300 } as unknown as MouseEvent);

      (directive as any).onMouseUp();

      expect(document.body.style.cursor).toBe('');
      expect(document.body.style.userSelect).toBe('');
    });
  });

  describe('ngOnDestroy()', () => {
    it('should remove mousemove and mouseup listeners from document', () => {
      const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');
      directive.onMouseDown({ preventDefault: jest.fn(), clientX: 300 } as unknown as MouseEvent);

      fixture.destroy();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('mousemove', (directive as any).mouseMoveBound);
      expect(removeEventListenerSpy).toHaveBeenCalledWith('mouseup', (directive as any).mouseUpBound);

      removeEventListenerSpy.mockRestore();
    });
  });
});
