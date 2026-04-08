import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SimpleChange } from '@angular/core';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/model';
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
      partNumber: 'PN-1',
      name: 'Pipe',
      category: 'Pipe',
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

    await TestBed.configureTestingModule({
      imports: [SidePanelComponent],
      providers: [{ provide: Router, useValue: routerMock }],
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

    expect(channel.postMessage).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: 'GRID_STATE_CHANGE' })
    );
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

  it('should handle PANEL_CLOSED and PANEL_ATTACHED messages', () => {
    const channel = BroadcastChannelMock.instances[0];
    const isOpenSpy = jest.spyOn(component.isOpen, 'emit');
    component.detachedWindowOpen.set(true);
    component.panelCollapsed.set(true);

    channel.emitMessage({ type: 'PANEL_CLOSED', timestamp: Date.now() });
    expect(component.detachedWindowOpen()).toBe(false);
    expect(localStorage.getItem('bom-panel-is-detached')).toBe('false');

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

  it('should clear detached state when popup closes before broadcast initialization', fakeAsync(() => {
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
});
