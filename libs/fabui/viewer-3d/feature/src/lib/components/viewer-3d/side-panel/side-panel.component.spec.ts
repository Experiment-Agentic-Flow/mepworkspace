import { SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { SidePanelComponent } from './side-panel.component';

class BroadcastChannelMock {
  static instances: BroadcastChannelMock[] = [];

  private messageHandler?: (event: MessageEvent<unknown>) => void;
  readonly postMessage = jest.fn();
  readonly close = jest.fn();

  constructor(public readonly name: string) {
    BroadcastChannelMock.instances.push(this);
  }

  addEventListener(event: string, handler: (event: MessageEvent<unknown>) => void): void {
    if (event === 'message') {
      this.messageHandler = handler;
    }
  }

  emitMessage(data: unknown): void {
    this.messageHandler?.({ data } as MessageEvent<unknown>);
  }
}

describe('SidePanelComponent', () => {
  let fixture: ComponentFixture<SidePanelComponent>;
  let component: SidePanelComponent;

  const mockItems: BOMItem[] = [
    {
      id: '1',
      partId: 'PART-1',
      productName: 'Pipe',
      domain: 'Mechanical',
      category: 'Pipe',
      partType: 'Standard',
      quantity: 2,
      length: 10,
      totalWeight: 15,
      status: 'active',
      weight: 7.5,
      size: '2"',
    },
  ];

  const routerMock = {
    createUrlTree: jest.fn().mockReturnValue('/detached-bom'),
  };

  const originalBroadcastChannel = globalThis.BroadcastChannel;

  beforeAll(() => {
    (globalThis as unknown as { BroadcastChannel: typeof BroadcastChannelMock }).BroadcastChannel =
      BroadcastChannelMock;
  });

  afterAll(() => {
    (globalThis as unknown as { BroadcastChannel: typeof originalBroadcastChannel }).BroadcastChannel =
      originalBroadcastChannel;
  });

  beforeEach(async () => {
    BroadcastChannelMock.instances = [];
    jest.clearAllMocks();
    localStorage.clear();

    const translocoServiceMock = {
      instant: jest.fn((key: string) => key),
      get: jest.fn(() => Promise.resolve({})),
    };

    await TestBed.configureTestingModule({
      imports: [SidePanelComponent],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: TranslocoService, useValue: translocoServiceMock },
      ],
    })
      .overrideComponent(SidePanelComponent, {
        set: {
          template: '<div></div>',
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(SidePanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize panel width to default when storage is invalid', () => {
    localStorage.setItem('bom-panel-width', 'invalid');
    const newFixture = TestBed.createComponent(SidePanelComponent);
    const newComponent = newFixture.componentInstance;

    expect(newComponent.panelWidth()).toBe(600);
  });

  it('should initialize detached window state from storage', () => {
    localStorage.setItem('bom-panel-is-detached', 'true');
    const newFixture = TestBed.createComponent(SidePanelComponent);
    const newComponent = newFixture.componentInstance;

    newComponent.ngOnInit();

    expect(newComponent.detachedWindowOpen()).toBe(true);
  });

  it('should skip broadcast channel setup when BroadcastChannel is unavailable', () => {
    const original = globalThis.BroadcastChannel;
    (globalThis as unknown as { BroadcastChannel?: typeof BroadcastChannel }).BroadcastChannel = undefined;

    const newFixture = TestBed.createComponent(SidePanelComponent);
    const newComponent = newFixture.componentInstance;

    expect(() => newFixture.detectChanges()).not.toThrow();
    expect((newComponent as unknown as { broadcastChannel?: BroadcastChannel }).broadcastChannel).toBeUndefined();

    (globalThis as unknown as { BroadcastChannel?: typeof BroadcastChannel }).BroadcastChannel = original;
  });

  it('should clamp width to max value in ngOnInit', () => {
    localStorage.setItem('bom-panel-width', '5000');
    const newFixture = TestBed.createComponent(SidePanelComponent);
    const newComponent = newFixture.componentInstance;

    newComponent.ngOnInit();

    expect(newComponent.panelWidth()).toBe(1200);
    expect(localStorage.getItem('bom-panel-width')).toBe('1200');
  });

  it('should emit retry when refreshData is called', () => {
    const emitSpy = jest.spyOn(component.retry, 'emit');

    component.refreshData();

    expect(emitSpy).toHaveBeenCalled();
  });

  it('should update width only for positive numeric values', () => {
    const initialWidth = component.panelWidth();

    component.onPanelResized({ size: Number.NaN });
    component.onPanelResized({ size: 0 });
    component.onPanelResized({ size: -50 });
    expect(component.panelWidth()).toBe(initialWidth);

    component.onPanelResized({ size: 700 });
    expect(component.panelWidth()).toBe(700);
  });

  it('should not emit panelResized while resizing', () => {
    const emitSpy = jest.spyOn(component.panelResized, 'emit');

    component.onPanelResizing({ size: 700 });

    expect(component.panelWidth()).toBe(700);
    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('should respond to DATA_UPDATE request from broadcast channel', () => {
    const channel = BroadcastChannelMock.instances[0];
    component.items = mockItems;

    channel.emitMessage({
      type: 'DATA_UPDATE',
      payload: { request: 'current-data' },
      timestamp: Date.now(),
    });

    expect(channel.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'DATA_UPDATE',
        payload: mockItems,
      })
    );
  });

  it('should ignore DATA_UPDATE messages without request payload', () => {
    const channel = BroadcastChannelMock.instances[0];

    channel.emitMessage({
      type: 'DATA_UPDATE',
      payload: mockItems,
      timestamp: Date.now(),
    });

    expect(channel.postMessage).not.toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'DATA_UPDATE',
      })
    );
  });

  it('should broadcast items on ngOnChanges only when detached window is open', () => {
    const channel = BroadcastChannelMock.instances[0];
    component.items = mockItems;
    (component as unknown as { detachedWindow: Window | null }).detachedWindow = {
      closed: false,
      close: jest.fn(),
    } as unknown as Window;

    component.ngOnChanges({
      items: new SimpleChange([], mockItems, false),
    });

    expect(channel.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'DATA_UPDATE', payload: mockItems })
    );
  });

  it('should not broadcast items on ngOnChanges when detached window is missing', () => {
    const channel = BroadcastChannelMock.instances[0];
    component.items = mockItems;

    component.ngOnChanges({
      items: new SimpleChange([], mockItems, false),
    });

    expect(channel.postMessage).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: 'DATA_UPDATE', payload: mockItems })
    );
  });

  it('should apply incoming GRID_STATE_CHANGE to bomGrid', fakeAsync(() => {
    const channel = BroadcastChannelMock.instances[0];
    const applyGridState = jest.fn();
    (component as unknown as { bomGrid: unknown }).bomGrid = { applyGridState, hideColumnChooser: jest.fn() };
    const incomingState = { columns: [{ dataField: 'name', visible: false }] };

    channel.emitMessage({
      type: 'GRID_STATE_CHANGE',
      payload: incomingState,
      timestamp: Date.now(),
    });
    tick();

    expect(applyGridState).toHaveBeenCalledWith(incomingState);
  }));

  it('should clear previous remote-state reset timer on consecutive GRID_STATE_CHANGE messages', fakeAsync(() => {
    const channel = BroadcastChannelMock.instances[0];
    const applyGridState = jest.fn();
    const clearTimeoutSpy = jest.spyOn(globalThis, 'clearTimeout');
    (component as unknown as { bomGrid: unknown }).bomGrid = { applyGridState, hideColumnChooser: jest.fn() };

    channel.emitMessage({
      type: 'GRID_STATE_CHANGE',
      payload: { columns: [{ dataField: 'name', visible: false }] },
      timestamp: Date.now(),
    });

    channel.emitMessage({
      type: 'GRID_STATE_CHANGE',
      payload: { columns: [{ dataField: 'name', visible: true }] },
      timestamp: Date.now(),
    });

    expect(clearTimeoutSpy).toHaveBeenCalled();
    tick();
  }));

  it('should clear pending remote-state reset timer on destroy', () => {
    const channel = BroadcastChannelMock.instances[0];
    const applyGridState = jest.fn();
    const clearTimeoutSpy = jest.spyOn(globalThis, 'clearTimeout');
    (component as unknown as { bomGrid: unknown }).bomGrid = { applyGridState, hideColumnChooser: jest.fn() };

    channel.emitMessage({
      type: 'GRID_STATE_CHANGE',
      payload: { columns: [{ dataField: 'name', visible: false }] },
      timestamp: Date.now(),
    });

    fixture.destroy();

    expect(clearTimeoutSpy).toHaveBeenCalled();
  });

  it('should broadcast grid state for relevant option changes', fakeAsync(() => {
    const channel = BroadcastChannelMock.instances[0];
    const state = { columns: [{ dataField: 'status', visible: true }] };
    (component as unknown as { bomGrid: unknown }).bomGrid = {
      getGridState: jest.fn().mockReturnValue(state),
      hideColumnChooser: jest.fn(),
    };

    const event = { fullName: 'columns[0].visible' } as DxDataGridTypes.OptionChangedEvent;
    component.onGridOptionChanged(event);
    tick();

    expect(channel.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'GRID_STATE_CHANGE',
        payload: state,
      })
    );
  }));

  it('should broadcast grid state when selectedRowKeys changes', fakeAsync(() => {
    const channel = BroadcastChannelMock.instances[0];
    const state = { selectedRowKeys: ['1', '2'] };
    (component as unknown as { bomGrid: unknown }).bomGrid = {
      getGridState: jest.fn().mockReturnValue(state),
      hideColumnChooser: jest.fn(),
    };

    component.onGridOptionChanged({ fullName: 'selectedRowKeys' } as DxDataGridTypes.OptionChangedEvent);
    tick();

    expect(channel.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'GRID_STATE_CHANGE',
        payload: state,
      })
    );
  }));

  it('should not broadcast grid state for irrelevant option changes', fakeAsync(() => {
    const channel = BroadcastChannelMock.instances[0];
    (component as unknown as { bomGrid: unknown }).bomGrid = {
      getGridState: jest.fn(),
      hideColumnChooser: jest.fn(),
    };

    const event = { fullName: 'focusedRowKey' } as DxDataGridTypes.OptionChangedEvent;
    component.onGridOptionChanged(event);
    tick();

    expect(channel.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'GRID_STATE_CHANGE' }));
  }));

  it('should not broadcast grid state while applying remote state', fakeAsync(() => {
    const channel = BroadcastChannelMock.instances[0];
    (component as unknown as { isApplyingRemoteState: boolean }).isApplyingRemoteState = true;
    (component as unknown as { bomGrid: unknown }).bomGrid = {
      getGridState: jest.fn(),
      hideColumnChooser: jest.fn(),
    };

    const event = { fullName: 'columns[0].visible' } as DxDataGridTypes.OptionChangedEvent;
    component.onGridOptionChanged(event);
    tick();

    expect(channel.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'GRID_STATE_CHANGE' }));
  }));

  it('should not broadcast grid state when event fullName is missing', fakeAsync(() => {
    const channel = BroadcastChannelMock.instances[0];
    (component as unknown as { bomGrid: unknown }).bomGrid = {
      getGridState: jest.fn(),
      hideColumnChooser: jest.fn(),
    };

    component.onGridOptionChanged({} as DxDataGridTypes.OptionChangedEvent);
    tick();

    expect(channel.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'GRID_STATE_CHANGE' }));
  }));

  it('should re-open the inline panel and reset detached state when PANEL_CLOSED is received', () => {
    const channel = BroadcastChannelMock.instances[0];
    const isOpenSpy = jest.spyOn(component.isOpen, 'emit');
    component.detachedWindowOpen.set(true);
    component.panelCollapsed.set(true);

    channel.emitMessage({ type: 'PANEL_CLOSED', timestamp: Date.now() });

    expect(component.detachedWindowOpen()).toBe(false);
    expect(localStorage.getItem('bom-panel-is-detached')).toBe('false');
    expect(component.panelCollapsed()).toBe(false);
    expect(isOpenSpy).toHaveBeenCalledWith(true);
  });

  it('should re-open the inline panel and reset detached state when PANEL_ATTACHED is received', () => {
    const channel = BroadcastChannelMock.instances[0];
    const isOpenSpy = jest.spyOn(component.isOpen, 'emit');
    component.detachedWindowOpen.set(true);
    component.panelCollapsed.set(true);

    channel.emitMessage({ type: 'PANEL_ATTACHED', timestamp: Date.now() });

    expect(component.panelCollapsed()).toBe(false);
    expect(localStorage.getItem('bom-panel-is-detached')).toBe('false');
    expect(isOpenSpy).toHaveBeenCalledWith(true);
  });

  it('should detach, persist grid state, and emit detached event', fakeAsync(() => {
    sessionStorage.setItem('fabui_session_token', 'token-123');

    const closeSpy = jest.spyOn(component, 'close').mockImplementation(() => undefined);
    const detachedSpy = jest.spyOn(component.detached, 'emit');
    const detachedWindowMock = { closed: false, close: jest.fn(), postMessage: jest.fn() } as unknown as Window;
    const openSpy = jest.spyOn(window, 'open').mockReturnValue(detachedWindowMock);
    const channel = BroadcastChannelMock.instances[0];
    const gridState = { columns: [{ dataField: 'partNumber', visible: true }] };
    (component as unknown as { bomGrid: unknown }).bomGrid = {
      getGridState: jest.fn().mockReturnValue(gridState),
      hideColumnChooser: jest.fn(),
    };
    component.items = mockItems;

    component.detach();

    expect(openSpy).toHaveBeenCalled();
    expect(localStorage.getItem('dataGridStorage')).toBe(JSON.stringify(gridState));
    expect(localStorage.getItem('bom-panel-is-detached')).toBe('true');
    expect((detachedWindowMock as unknown as { postMessage: jest.Mock }).postMessage).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'FABUI_SESSION_TOKEN' }),
      window.location.origin
    );
    expect(closeSpy).toHaveBeenCalled();
    expect(detachedSpy).toHaveBeenCalled();
    expect(channel.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'DATA_UPDATE',
        payload: mockItems,
      })
    );
  }));

  it('should not force-close detached window when component is destroyed', () => {
    const detachedWindowMock = { closed: false, close: jest.fn(), postMessage: jest.fn() } as unknown as Window;
    (component as unknown as { detachedWindow: Window | null }).detachedWindow = detachedWindowMock;

    fixture.destroy();

    expect(detachedWindowMock.close).not.toHaveBeenCalled();
  });

  it('should not close or emit detached if popup window fails to open', () => {
    const closeSpy = jest.spyOn(component, 'close').mockImplementation(() => undefined);
    const detachedSpy = jest.spyOn(component.detached, 'emit');
    jest.spyOn(window, 'open').mockReturnValue(null);

    component.detach();

    expect(closeSpy).not.toHaveBeenCalled();
    expect(detachedSpy).not.toHaveBeenCalled();
  });

  it('should re-open inline panel when popup closes before broadcast initialization', fakeAsync(() => {
    const isOpenSpy = jest.spyOn(component.isOpen, 'emit');
    const closeSpy = jest.spyOn(component, 'close').mockImplementation(() => undefined);
    const detachedWindowMock = { closed: false, close: jest.fn(), postMessage: jest.fn() } as unknown as Window;
    jest.spyOn(window, 'open').mockReturnValue(detachedWindowMock);
    (component as unknown as { bomGrid: unknown }).bomGrid = {
      getGridState: jest.fn().mockReturnValue({ columns: [] }),
      hideColumnChooser: jest.fn(),
    };

    component.detach();

    expect(component.detachedWindowOpen()).toBe(true);
    expect(localStorage.getItem('bom-panel-is-detached')).toBe('true');

    (detachedWindowMock as unknown as { closed: boolean }).closed = true;
    tick(500);

    expect(component.detachedWindowOpen()).toBe(false);
    expect(localStorage.getItem('bom-panel-is-detached')).toBe('false');
    expect(component.panelCollapsed()).toBe(false);
    expect(isOpenSpy).toHaveBeenCalledWith(true);
    expect(closeSpy).toHaveBeenCalled();
  }));

  it('should hide column chooser when close collapses panel', () => {
    const hideColumnChooser = jest.fn();
    (component as unknown as { bomGrid: unknown }).bomGrid = { hideColumnChooser };

    component.panelCollapsed.set(false);
    component.close();

    expect(component.panelCollapsed()).toBe(true);
    expect(hideColumnChooser).toHaveBeenCalled();
  });

  it('should skip broadcast when channel is unavailable', () => {
    (component as unknown as { broadcastChannel?: BroadcastChannel }).broadcastChannel = undefined;

    expect(() =>
      (component as unknown as { sendBroadcastMessage: (message: unknown) => void }).sendBroadcastMessage({
        type: 'DATA_UPDATE',
        timestamp: Date.now(),
      })
    ).not.toThrow();
  });

  it('should ignore GRID_STATE_CHANGE when payload is missing', () => {
    const channel = BroadcastChannelMock.instances[0];
    const applyGridState = jest.fn();
    (component as unknown as { bomGrid: unknown }).bomGrid = { applyGridState, hideColumnChooser: jest.fn() };

    channel.emitMessage({
      type: 'GRID_STATE_CHANGE',
      timestamp: Date.now(),
    });

    expect(applyGridState).not.toHaveBeenCalled();
  });

  it('should not schedule grid state broadcast when bomGrid is unavailable', () => {
    (component as unknown as { bomGrid?: unknown }).bomGrid = undefined;

    expect(() =>
      (component as unknown as { scheduleGridStateBroadcast: () => void }).scheduleGridStateBroadcast()
    ).not.toThrow();
  });

  it('should clear pending grid state broadcast timeout before scheduling new one', () => {
    const clearTimeoutSpy = jest.spyOn(globalThis, 'clearTimeout');
    (component as unknown as { bomGrid: unknown }).bomGrid = {
      getGridState: jest.fn().mockReturnValue({ columns: [] }),
      hideColumnChooser: jest.fn(),
    };
    (component as unknown as { pendingStateBroadcastId: number | null }).pendingStateBroadcastId = 123;

    (component as unknown as { scheduleGridStateBroadcast: () => void }).scheduleGridStateBroadcast();

    expect(clearTimeoutSpy).toHaveBeenCalledWith(123);
  });

  it('should handle detach errors without throwing', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    routerMock.createUrlTree.mockImplementationOnce(() => {
      throw new Error('route failed');
    });

    expect(() => component.detach()).not.toThrow();
    expect(errorSpy).toHaveBeenCalled();

    errorSpy.mockRestore();
  });

  it('should route header toolbar detach action', () => {
    const detachSpy = jest.spyOn(component, 'detach').mockImplementation(() => undefined);
    component.onHeaderToolSelected({ id: 'detach' } as any);
    expect(detachSpy).toHaveBeenCalled();
  });

  it('should route header toolbar refresh action', () => {
    const retrySpy = jest.spyOn(component.retry, 'emit');
    component.onHeaderToolSelected({ id: 'refresh' } as any);
    expect(retrySpy).toHaveBeenCalled();
  });

  it('should route header toolbar close action', () => {
    const closeSpy = jest.spyOn(component, 'close').mockImplementation(() => undefined);
    component.onHeaderToolSelected({ id: 'close' } as any);
    expect(closeSpy).toHaveBeenCalled();
  });

  it('should not throw for unknown header tool id', () => {
    expect(() => component.onHeaderToolSelected({ id: 'unknown' } as any)).not.toThrow();
  });

  it('should open panel when open input changes to true', fakeAsync(() => {
    component.panelCollapsed.set(true);
    component.ngOnChanges({ open: new SimpleChange(false, true, false) });
    tick(0);
    expect(component.panelCollapsed()).toBe(false);
  }));

  it('should close panel when open input changes to false', fakeAsync(() => {
    component.panelCollapsed.set(false);
    (component as unknown as { bomGrid: unknown }).bomGrid = { hideColumnChooser: jest.fn() };
    component.ngOnChanges({ open: new SimpleChange(true, false, false) });
    tick(0);
    expect(component.panelCollapsed()).toBe(true);
  }));

  it('should apply size when size input changes with positive value', fakeAsync(() => {
    component.ngOnChanges({ size: new SimpleChange(600, 800, false) });
    tick(0);
    expect(component.panelWidth()).toBe(800);
  }));

  it('should skip applying size when size input change is not positive', fakeAsync(() => {
    const initialWidth = component.panelWidth();
    component.ngOnChanges({ size: new SimpleChange(600, 0, false) });
    tick(0);
    expect(component.panelWidth()).toBe(initialWidth);
  }));

  it('should call updateDimensions and repaint on scheduled layout refresh', fakeAsync(() => {
    const updateDimensions = jest.fn();
    const repaint = jest.fn();
    (component as unknown as { bomGrid: unknown }).bomGrid = {
      dataGrid: { instance: { updateDimensions, repaint } },
      hideColumnChooser: jest.fn(),
    };
    component.ngOnChanges({ position: new SimpleChange('left', 'right', false) });
    tick(0);
    expect(updateDimensions).toHaveBeenCalled();
    expect(repaint).toHaveBeenCalled();
  }));

  it('should skip grid refresh when dataGrid instance is absent', fakeAsync(() => {
    (component as unknown as { bomGrid: unknown }).bomGrid = {
      dataGrid: { instance: null },
      hideColumnChooser: jest.fn(),
    };
    component.ngOnChanges({ size: new SimpleChange(600, 750, false) });
    tick(0);
    expect(component.panelWidth()).toBe(750);
  }));

  it('should not transfer session token when none is stored', () => {
    sessionStorage.clear();
    const detachedWindowMock = { closed: false, close: jest.fn(), postMessage: jest.fn() } as unknown as Window;
    jest.spyOn(window, 'open').mockReturnValue(detachedWindowMock);
    jest.spyOn(component, 'close').mockImplementation(() => undefined);

    component.detach();

    expect((detachedWindowMock as unknown as { postMessage: jest.Mock }).postMessage).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: 'FABUI_SESSION_TOKEN' }),
      expect.anything()
    );
  });

  it('should skip postMessage when detached window is already closed during token transfer', () => {
    sessionStorage.setItem('fabui_session_token', 'token-xyz');
    const closedWindowMock = { closed: true, close: jest.fn(), postMessage: jest.fn() } as unknown as Window;
    jest.spyOn(window, 'open').mockReturnValue(closedWindowMock);
    jest.spyOn(component, 'close').mockImplementation(() => undefined);

    component.detach();

    expect((closedWindowMock as unknown as { postMessage: jest.Mock }).postMessage).not.toHaveBeenCalled();
  });

  it('should handle token transfer postMessage errors gracefully', () => {
    sessionStorage.setItem('fabui_session_token', 'token-xyz');
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const errorWindowMock = {
      closed: false,
      close: jest.fn(),
      postMessage: jest.fn().mockImplementation(() => {
        throw new Error('postMessage failed');
      }),
    } as unknown as Window;
    jest.spyOn(window, 'open').mockReturnValue(errorWindowMock);
    jest.spyOn(component, 'close').mockImplementation(() => undefined);

    expect(() => component.detach()).not.toThrow();
    expect(warnSpy).toHaveBeenCalled();

    warnSpy.mockRestore();
  });

  it('should handle BroadcastChannel constructor error gracefully', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    (globalThis as unknown as { BroadcastChannel: unknown }).BroadcastChannel = () => {
      throw new Error('not supported');
    };

    const newFixture = TestBed.createComponent(SidePanelComponent);
    expect(() => newFixture.detectChanges()).not.toThrow();
    expect(warnSpy).toHaveBeenCalled();

    (globalThis as unknown as { BroadcastChannel: typeof BroadcastChannelMock }).BroadcastChannel =
      BroadcastChannelMock;
    warnSpy.mockRestore();
  });

  it('should handle postMessage errors in sendBroadcastMessage gracefully', () => {
    const channel = BroadcastChannelMock.instances[0];
    channel.postMessage.mockImplementationOnce(() => {
      throw new Error('send failed');
    });
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);

    expect(() =>
      (component as unknown as { sendBroadcastMessage: (msg: unknown) => void }).sendBroadcastMessage({
        type: 'DATA_UPDATE',
        timestamp: Date.now(),
      })
    ).not.toThrow();
    expect(warnSpy).toHaveBeenCalled();

    warnSpy.mockRestore();
  });

  it('should handle non-Error throws in sendBroadcastMessage', () => {
    const channel = BroadcastChannelMock.instances[0];
    channel.postMessage.mockImplementationOnce(() => {
      throw 'connection lost';
    });
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);

    expect(() =>
      (component as unknown as { sendBroadcastMessage: (msg: unknown) => void }).sendBroadcastMessage({
        type: 'DATA_UPDATE',
        timestamp: Date.now(),
      })
    ).not.toThrow();
    expect(warnSpy).toHaveBeenCalled();

    warnSpy.mockRestore();
  });

  it('should clear previous reset timer when new GRID_STATE_CHANGE arrives', fakeAsync(() => {
    const clearTimeoutSpy = jest.spyOn(globalThis, 'clearTimeout');
    const applyGridState = jest.fn();
    const channel = BroadcastChannelMock.instances[0];
    (component as unknown as { bomGrid: unknown }).bomGrid = { applyGridState, hideColumnChooser: jest.fn() };
    (component as unknown as { resetApplyingRemoteStateId: number | null }).resetApplyingRemoteStateId = 42;

    channel.emitMessage({
      type: 'GRID_STATE_CHANGE',
      payload: { columns: [] },
      timestamp: Date.now(),
    });

    expect(clearTimeoutSpy).toHaveBeenCalledWith(42);
    tick();
  }));

  it('should ignore DATA_UPDATE with non-object payload', () => {
    const channel = BroadcastChannelMock.instances[0];

    channel.emitMessage({
      type: 'DATA_UPDATE',
      payload: 'not-an-object',
      timestamp: Date.now(),
    });

    expect(channel.postMessage).not.toHaveBeenCalled();
  });
});

