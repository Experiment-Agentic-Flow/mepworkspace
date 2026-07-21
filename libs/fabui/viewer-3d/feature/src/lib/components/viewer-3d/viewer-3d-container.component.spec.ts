import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Viewer3DComponentContainer } from './viewer-3d-container.component';

describe('Viewer3DComponentContainer', () => {
  let component: Viewer3DComponentContainer;
  let fixture: ComponentFixture<Viewer3DComponentContainer>;

  function createComponent(): void {
    fixture = TestBed.createComponent(Viewer3DComponentContainer);
    component = fixture.componentInstance;
  }

  beforeEach(async () => {
    jest.resetAllMocks();
    jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => undefined);

    TestBed.overrideComponent(Viewer3DComponentContainer, {
      set: { imports: [], template: '', schemas: [NO_ERRORS_SCHEMA] },
    });

    await TestBed.configureTestingModule({
      imports: [
        Viewer3DComponentContainer,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      createComponent();
      expect(component).toBeTruthy();
    });

    it('should have initial signal values before ngOnInit', () => {
      createComponent();
      expect(component.panelOpen()).toBe(true);
      expect(component.panelSize()).toBe(600);
    });

    it('should expose correct constant values', () => {
      createComponent();
      expect(component.panelMinSize()).toBe(300);
      expect(component.panelMaxSize()).toBe(1200);
      expect(component.toolbarRailWidth).toBe(40);
      expect(component.panelTools).toEqual(['bill-of-materials']);
    });
  });

  describe('ngOnInit', () => {
    it('should set panelOpen to true when COLLAPSED is not stored', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
      createComponent();
      component.ngOnInit();
      expect(component.panelOpen()).toBe(true);
    });

    it('should set panelOpen to false when COLLAPSED storage value is "true"', () => {
      jest
        .spyOn(Storage.prototype, 'getItem')
        .mockImplementation((key) => (key === 'bom-panel-collapsed' ? 'true' : null));
      createComponent();
      component.ngOnInit();
      expect(component.panelOpen()).toBe(false);
    });

    it('should clear active BOM tool when initialized from collapsed storage state', () => {
      jest
        .spyOn(Storage.prototype, 'getItem')
        .mockImplementation((key) => (key === 'bom-panel-collapsed' ? 'true' : null));
      createComponent();
      component.ngOnInit();
      expect(component.activeTool()).toBeNull();
    });

    it('should set panelOpen to true when COLLAPSED storage value is "false"', () => {
      jest
        .spyOn(Storage.prototype, 'getItem')
        .mockImplementation((key) => (key === 'bom-panel-collapsed' ? 'false' : null));
      createComponent();
      component.ngOnInit();
      expect(component.panelOpen()).toBe(true);
    });

    it('should use default panel size when no size is stored', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
      createComponent();
      component.ngOnInit();
      expect(component.panelSize()).toBe(600);
    });

    it('should set panel size from storage when value is valid and within bounds', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => (key === 'bom-panel-width' ? '800' : null));
      createComponent();
      component.ngOnInit();
      expect(component.panelSize()).toBe(800);
    });

    it('should clamp stored panel size to minimum when below min', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => (key === 'bom-panel-width' ? '100' : null));
      createComponent();
      component.ngOnInit();
      expect(component.panelSize()).toBe(300);
    });

    it('should clamp stored panel size to maximum when above max', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => (key === 'bom-panel-width' ? '2000' : null));
      createComponent();
      component.ngOnInit();
      expect(component.panelSize()).toBe(1200);
    });

    it('should use default size when stored value is zero', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => (key === 'bom-panel-width' ? '0' : null));
      createComponent();
      component.ngOnInit();
      expect(component.panelSize()).toBe(600);
    });

    it('should use default size when stored value is negative', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => (key === 'bom-panel-width' ? '-100' : null));
      createComponent();
      component.ngOnInit();
      expect(component.panelSize()).toBe(600);
    });

    it('should use default size when stored value is not a number', () => {
      jest
        .spyOn(Storage.prototype, 'getItem')
        .mockImplementation((key) => (key === 'bom-panel-width' ? 'not-a-number' : null));
      createComponent();
      component.ngOnInit();
      expect(component.panelSize()).toBe(600);
    });
  });

  describe('Computed Signals', () => {
    it('should clamp panelReservedSize to minimum when panelSize is below min', () => {
      createComponent();
      component.panelSize.set(100);
      expect(component.panelReservedSize()).toBe(300);
    });

    it('should clamp panelReservedSize to maximum when panelSize is above max', () => {
      createComponent();
      component.panelSize.set(2000);
      expect(component.panelReservedSize()).toBe(1200);
    });

    it('should return exact panelReservedSize when panelSize is within bounds', () => {
      createComponent();
      component.panelSize.set(600);
      expect(component.panelReservedSize()).toBe(600);
    });

    it('should compute contentRightOffset as rail plus panel size when panel is open', () => {
      createComponent();
      component.panelOpen.set(true);
      component.panelSize.set(600);
      expect(component.contentRightOffset()).toBe(640);
    });

    it('should compute contentRightOffset as rail width only when panel is closed', () => {
      createComponent();
      component.panelOpen.set(false);
      expect(component.contentRightOffset()).toBe(40);
    });

    it('should compute contentWidth accounting for panel and rail when panel is open', () => {
      createComponent();
      component.panelOpen.set(true);
      component.panelSize.set(600);
      expect(component.contentWidth()).toBe('calc(100% - 640px)');
    });

    it('should compute contentWidth accounting for rail only when panel is closed', () => {
      createComponent();
      component.panelOpen.set(false);
      expect(component.contentWidth()).toBe('calc(100% - 40px)');
    });

    it('should return bill-of-materials as activeTool when panel is open', () => {
      createComponent();
      component.panelOpen.set(true);
      expect(component.activeTool()).toBe('bill-of-materials');
    });

    it('should return null as activeTool when a non-bom tool is selected', () => {
      createComponent();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      component.onToolbarToolSelected({ id: 'refresh' as any });
      expect(component.activeTool()).toBeNull();
    });
  });

  describe('togglePanel', () => {
    it('should close panel when panel is open', () => {
      createComponent();
      component.panelOpen.set(true);
      component.togglePanel();
      expect(component.panelOpen()).toBe(false);
    });

    it('should open panel when panel is closed', () => {
      createComponent();
      component.panelOpen.set(false);
      component.togglePanel();
      expect(component.panelOpen()).toBe(true);
    });
  });

  describe('onPanelOpenChanged', () => {
    it('should set panelOpen to true', () => {
      createComponent();
      component.onPanelOpenChanged(true);
      expect(component.panelOpen()).toBe(true);
    });

    it('should set panelOpen to false', () => {
      createComponent();
      component.onPanelOpenChanged(false);
      expect(component.panelOpen()).toBe(false);
    });

    it('should clear active BOM tool when panel is closed', () => {
      createComponent();
      component.onPanelOpenChanged(false);
      expect(component.activeTool()).toBeNull();
    });

    it('should save collapsed=true to localStorage when closing', () => {
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
      createComponent();
      component.onPanelOpenChanged(false);
      expect(setItemSpy).toHaveBeenCalledWith('bom-panel-collapsed', 'true');
    });

    it('should save collapsed=false to localStorage when opening', () => {
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
      createComponent();
      component.onPanelOpenChanged(true);
      expect(setItemSpy).toHaveBeenCalledWith('bom-panel-collapsed', 'false');
    });
  });

  describe('onPanelResized', () => {
    it('should update panelSize when given a valid value within bounds', () => {
      createComponent();
      component.onPanelResized({ size: 800 });
      expect(component.panelSize()).toBe(800);
    });

    it('should clamp panelSize to minimum when size is below min', () => {
      createComponent();
      component.onPanelResized({ size: 100 });
      expect(component.panelSize()).toBe(300);
    });

    it('should clamp panelSize to maximum when size is above max', () => {
      createComponent();
      component.onPanelResized({ size: 2000 });
      expect(component.panelSize()).toBe(1200);
    });

    it('should ignore NaN and not update panelSize', () => {
      createComponent();
      const initialSize = component.panelSize();
      component.onPanelResized({ size: Number.NaN });
      expect(component.panelSize()).toBe(initialSize);
    });

    it('should ignore Infinity and not update panelSize', () => {
      createComponent();
      const initialSize = component.panelSize();
      component.onPanelResized({ size: Infinity });
      expect(component.panelSize()).toBe(initialSize);
    });

    it('should ignore zero and not update panelSize', () => {
      createComponent();
      const initialSize = component.panelSize();
      component.onPanelResized({ size: 0 });
      expect(component.panelSize()).toBe(initialSize);
    });

    it('should ignore negative values and not update panelSize', () => {
      createComponent();
      const initialSize = component.panelSize();
      component.onPanelResized({ size: -100 });
      expect(component.panelSize()).toBe(initialSize);
    });

    it('should save clamped size to localStorage when valid', () => {
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
      createComponent();
      component.onPanelResized({ size: 800 });
      expect(setItemSpy).toHaveBeenCalledWith('bom-panel-width', '800');
    });
  });

  describe('onToolbarToolSelected', () => {
    it('should open panel when bill-of-materials tool is selected', () => {
      createComponent();
      component.panelOpen.set(false);
      component.onToolbarToolSelected({ id: 'bill-of-materials' });
      expect(component.panelOpen()).toBe(true);
      expect(component.activeTool()).toBe('bill-of-materials');
    });

    it('should open panel on first BOM click after closed initialization', () => {
      jest
        .spyOn(Storage.prototype, 'getItem')
        .mockImplementation((key) => (key === 'bom-panel-collapsed' ? 'true' : null));
      createComponent();
      component.ngOnInit();

      expect(component.panelOpen()).toBe(false);
      expect(component.activeTool()).toBeNull();

      component.onToolbarToolSelected({ id: 'bill-of-materials' });

      expect(component.panelOpen()).toBe(true);
      expect(component.activeTool()).toBe('bill-of-materials');
    });

    it('should close panel when a different tool id is selected', () => {
      createComponent();
      component.panelOpen.set(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      component.onToolbarToolSelected({ id: 'refresh' as any });
      expect(component.panelOpen()).toBe(false);
    });
  });

  describe('onRetryOrRefresh', () => {
    it('should not throw when called', () => {
      createComponent();
      expect(() => component.onRetryOrRefresh()).not.toThrow();
    });
  });

  describe('Component Lifecycle', () => {
    it('should handle component destruction gracefully', () => {
      createComponent();
      fixture.detectChanges();
      expect(() => fixture.destroy()).not.toThrow();
    });
  });
});
