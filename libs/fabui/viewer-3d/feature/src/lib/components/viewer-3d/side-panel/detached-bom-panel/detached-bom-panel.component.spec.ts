import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { Viewer3DFacade } from '@hcworkspace/fabui/viewer3D/data-access';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/model';
import { DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { BehaviorSubject } from 'rxjs';
import { DetachedBOMPanelComponent } from './detached-bom-panel.component';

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

describe('DetachedBOMPanelComponent', () => {
  let fixture: ComponentFixture<DetachedBOMPanelComponent>;
  let component: DetachedBOMPanelComponent;

  let billOfMaterialsSubject: BehaviorSubject<BOMItem[] | null>;
  let loadingSubject: BehaviorSubject<boolean>;
  let errorSubject: BehaviorSubject<string | null>;

  const mockFacade = {
    billOfMaterials$: undefined as unknown as BehaviorSubject<BOMItem[] | null>,
    loading$: undefined as unknown as BehaviorSubject<boolean>,
    error$: undefined as unknown as BehaviorSubject<string | null>,
    getBillOfMaterials: jest.fn(),
  };

  const sampleItems: BOMItem[] = [
    {
      id: '1',
      partId: 'p1',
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

    billOfMaterialsSubject = new BehaviorSubject<BOMItem[] | null>(null);
    loadingSubject = new BehaviorSubject<boolean>(false);
    errorSubject = new BehaviorSubject<string | null>(null);

    mockFacade.billOfMaterials$ = billOfMaterialsSubject;
    mockFacade.loading$ = loadingSubject;
    mockFacade.error$ = errorSubject;

    await TestBed.configureTestingModule({
      imports: [DetachedBOMPanelComponent],
      providers: [{ provide: Viewer3DFacade, useValue: mockFacade }],
    })
      .overrideComponent(DetachedBOMPanelComponent, {
        set: {
          template: '<div></div>',
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(DetachedBOMPanelComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize broadcast channel and request current data from main window', fakeAsync(() => {
    fixture.detectChanges();

    expect(BroadcastChannelMock.instances).toHaveLength(1);

    flush(); // drain the pending notifyMainWindow timeout
  }));

  it('should initialize signals with default values and be unaffected by facade streams', () => {
    fixture.detectChanges();

    loadingSubject.next(true);
    errorSubject.next('Load failed');
    billOfMaterialsSubject.next(sampleItems);

    expect(component.loading()).toBe(false);
    expect(component.error()).toBeNull();
    expect(component.items()).toEqual([]);
  });

  it('should update items from DATA_UPDATE message', fakeAsync(() => {
    fixture.detectChanges();
    const channel = BroadcastChannelMock.instances[0];

    const incomingItems: BOMItem[] = [
      {
        id: '2',
        partId: 'p2',
        productName: 'Fitting',
        domain: 'Mechanical',
        category: 'Fitting',
        partType: 'Standard',
        quantity: 1,
        totalWeight: 5,
        status: 'active',
      },
    ];

    channel.emitMessage({
      type: 'DATA_UPDATE',
      payload: incomingItems,
      timestamp: Date.now(),
    });
    tick();

    expect(component.items()).toEqual(incomingItems);
  }));

  it('should store session token when opener sends a valid message', () => {
    fixture.detectChanges();
    sessionStorage.removeItem('fabui_session_token');

    const openerRef = {} as Window;
    const originalOpener = window.opener;
    Object.defineProperty(window, 'opener', {
      configurable: true,
      value: openerRef,
    });

    window.dispatchEvent(
      new MessageEvent('message', {
        origin: window.location.origin,
        data: { type: 'FABUI_SESSION_TOKEN', token: 'token-123' },
        source: openerRef,
      })
    );

    expect(sessionStorage.getItem('fabui_session_token')).toBe('token-123');

    Object.defineProperty(window, 'opener', {
      configurable: true,
      value: originalOpener,
    });
  });

  it('should ignore token message when opener is missing', () => {
    fixture.detectChanges();
    sessionStorage.removeItem('fabui_session_token');

    const originalOpener = window.opener;
    Object.defineProperty(window, 'opener', {
      configurable: true,
      value: null,
    });

    window.dispatchEvent(
      new MessageEvent('message', {
        origin: window.location.origin,
        data: { type: 'FABUI_SESSION_TOKEN', token: 'token-ignored' },
        source: window,
      })
    );

    expect(sessionStorage.getItem('fabui_session_token')).toBeNull();

    Object.defineProperty(window, 'opener', {
      configurable: true,
      value: originalOpener,
    });
  });

  it('should ignore token message when source does not match opener', () => {
    fixture.detectChanges();
    sessionStorage.removeItem('fabui_session_token');

    const openerRef = {} as Window;
    const originalOpener = window.opener;
    Object.defineProperty(window, 'opener', {
      configurable: true,
      value: openerRef,
    });

    window.dispatchEvent(
      new MessageEvent('message', {
        origin: window.location.origin,
        data: { type: 'FABUI_SESSION_TOKEN', token: 'token-ignored' },
        source: window,
      })
    );

    expect(sessionStorage.getItem('fabui_session_token')).toBeNull();

    Object.defineProperty(window, 'opener', {
      configurable: true,
      value: originalOpener,
    });
  });

  it('should ignore DATA_UPDATE payload when it is not an array', fakeAsync(() => {
    fixture.detectChanges();
    const channel = BroadcastChannelMock.instances[0];
    component.items.set(sampleItems);

    channel.emitMessage({
      type: 'DATA_UPDATE',
      payload: { request: 'current-data' },
      timestamp: Date.now(),
    });
    tick();

    expect(component.items()).toEqual(sampleItems);
  }));

  it('should skip broadcast channel setup when BroadcastChannel is unavailable', () => {
    const original = globalThis.BroadcastChannel;
    (globalThis as unknown as { BroadcastChannel?: typeof BroadcastChannel }).BroadcastChannel = undefined;

    const newFixture = TestBed.createComponent(DetachedBOMPanelComponent);

    expect(() => newFixture.detectChanges()).not.toThrow();
    expect(BroadcastChannelMock.instances).toHaveLength(0);

    (globalThis as unknown as { BroadcastChannel?: typeof BroadcastChannel }).BroadcastChannel = original;
  });

  it('should broadcast grid state change when relevant option changes', fakeAsync(() => {
    fixture.detectChanges();
    const channel = BroadcastChannelMock.instances[0];

    const gridState = { columns: [{ dataField: 'name', visible: true }] };
    const bomGridMock = {
      getGridState: jest.fn().mockReturnValue(gridState),
      applyGridState: jest.fn(),
    };
    (component as unknown as { bomGrid: unknown }).bomGrid = bomGridMock;

    const event = { fullName: 'columns[0].visible' } as DxDataGridTypes.OptionChangedEvent;
    component.onGridOptionChanged(event);
    tick();

    expect(bomGridMock.getGridState).toHaveBeenCalled();
    expect(channel.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'GRID_STATE_CHANGE',
        payload: gridState,
      })
    );
  }));

  it('should broadcast grid state change when selectedRowKeys changes', fakeAsync(() => {
    fixture.detectChanges();
    const channel = BroadcastChannelMock.instances[0];

    const gridState = { selectedRowKeys: ['1'] };
    const bomGridMock = {
      getGridState: jest.fn().mockReturnValue(gridState),
      applyGridState: jest.fn(),
    };
    (component as unknown as { bomGrid: unknown }).bomGrid = bomGridMock;

    component.onGridOptionChanged({ fullName: 'selectedRowKeys' } as DxDataGridTypes.OptionChangedEvent);
    tick();

    expect(channel.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'GRID_STATE_CHANGE',
        payload: gridState,
      })
    );
  }));

  it('should apply remote grid state from GRID_STATE_CHANGE message', fakeAsync(() => {
    fixture.detectChanges();
    const channel = BroadcastChannelMock.instances[0];

    const bomGridMock = {
      getGridState: jest.fn(),
      applyGridState: jest.fn(),
    };
    (component as unknown as { bomGrid: unknown }).bomGrid = bomGridMock;

    const remoteState = { columns: [{ dataField: 'quantity', visible: false }] };
    channel.emitMessage({
      type: 'GRID_STATE_CHANGE',
      payload: remoteState,
      timestamp: Date.now(),
    });
    tick();

    expect(bomGridMock.applyGridState).toHaveBeenCalledWith(remoteState);
  }));

  it('should not apply remote state when GRID_STATE_CHANGE payload is empty', fakeAsync(() => {
    fixture.detectChanges();
    const channel = BroadcastChannelMock.instances[0];
    const bomGridMock = {
      getGridState: jest.fn(),
      applyGridState: jest.fn(),
    };
    (component as unknown as { bomGrid: unknown }).bomGrid = bomGridMock;

    channel.emitMessage({
      type: 'GRID_STATE_CHANGE',
      timestamp: Date.now(),
    });
    tick();

    expect(bomGridMock.applyGridState).not.toHaveBeenCalled();
  }));

  it('should skip broadcasting option changes while applying remote state', fakeAsync(() => {
    fixture.detectChanges();
    const channel = BroadcastChannelMock.instances[0];
    (component as unknown as { isApplyingRemoteState: boolean }).isApplyingRemoteState = true;
    (component as unknown as { bomGrid: unknown }).bomGrid = {
      getGridState: jest.fn(),
      applyGridState: jest.fn(),
    };

    component.onGridOptionChanged({ fullName: 'columns[0].visible' } as DxDataGridTypes.OptionChangedEvent);
    tick();

    expect(channel.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'GRID_STATE_CHANGE' }));
  }));

  it('should skip broadcasting option changes for irrelevant fields', fakeAsync(() => {
    fixture.detectChanges();
    const channel = BroadcastChannelMock.instances[0];
    (component as unknown as { bomGrid: unknown }).bomGrid = {
      getGridState: jest.fn(),
      applyGridState: jest.fn(),
    };

    component.onGridOptionChanged({ fullName: 'focusedRowKey' } as DxDataGridTypes.OptionChangedEvent);
    tick();

    expect(channel.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'GRID_STATE_CHANGE' }));
  }));

  it('should skip broadcasting option changes when fullName is missing', fakeAsync(() => {
    fixture.detectChanges();
    const channel = BroadcastChannelMock.instances[0];
    (component as unknown as { bomGrid: unknown }).bomGrid = {
      getGridState: jest.fn(),
      applyGridState: jest.fn(),
    };

    component.onGridOptionChanged({} as DxDataGridTypes.OptionChangedEvent);
    tick();

    expect(channel.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'GRID_STATE_CHANGE' }));
  }));

  it('should refresh BOM grid when refreshData is called', () => {
    fixture.detectChanges();
    const bomGridMock = {
      refreshData: jest.fn(),
    };
    (component as unknown as { bomGrid: unknown }).bomGrid = bomGridMock;

    component.refreshData();

    expect(bomGridMock.refreshData).toHaveBeenCalledTimes(1);
    expect(mockFacade.getBillOfMaterials).not.toHaveBeenCalled();
  });

  it('should route header toolbar actions to attach and refresh handlers', () => {
    fixture.detectChanges();
    const attachSpy = jest.spyOn(component, 'attachPanel').mockImplementation(() => undefined);
    const refreshSpy = jest.spyOn(component, 'refreshData').mockImplementation(() => undefined);

    component.onHeaderToolSelected({ id: 'attach' });
    component.onHeaderToolSelected({ id: 'refresh' });

    expect(attachSpy).toHaveBeenCalledTimes(1);
    expect(refreshSpy).toHaveBeenCalledTimes(1);

    attachSpy.mockRestore();
    refreshSpy.mockRestore();
  });
  it('should attach panel and close window', fakeAsync(() => {
    fixture.detectChanges();
    const channel = BroadcastChannelMock.instances[0];
    const closeSpy = jest.spyOn(window, 'close').mockImplementation(() => undefined);

    component.attachPanel();

    expect(channel.postMessage).toHaveBeenCalledWith(expect.objectContaining({ type: 'PANEL_ATTACHED' }));

    tick(100);
    expect(closeSpy).toHaveBeenCalled();
    closeSpy.mockRestore();
  }));

  it('should notify PANEL_CLOSED when detached window is closed without attaching', () => {
    fixture.detectChanges();
    const channel = BroadcastChannelMock.instances[0];

    window.dispatchEvent(new Event('beforeunload'));

    expect(channel.postMessage).toHaveBeenCalledWith(expect.objectContaining({ type: 'PANEL_CLOSED' }));
    expect(channel.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'PANEL_ATTACHED' }));
  });

  it('should notify PANEL_ATTACHED only once across repeated attach calls', fakeAsync(() => {
    fixture.detectChanges();
    const channel = BroadcastChannelMock.instances[0];
    const closeSpy = jest.spyOn(window, 'close').mockImplementation(() => undefined);

    component.attachPanel();
    component.attachPanel();
    tick(100);

    const panelAttachedCalls = channel.postMessage.mock.calls.filter(
      ([message]) => (message as { type?: string }).type === 'PANEL_ATTACHED'
    );
    expect(panelAttachedCalls).toHaveLength(1);
    closeSpy.mockRestore();
  }));

  it('should handle broadcast postMessage errors safely', fakeAsync(() => {
    fixture.detectChanges();
    const channel = BroadcastChannelMock.instances[0];
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const closeSpy = jest.spyOn(window, 'close').mockImplementation(() => undefined);
    channel.postMessage.mockImplementation(() => {
      throw new Error('post failed');
    });

    component.attachPanel();
    tick(100);

    expect(warnSpy).toHaveBeenCalled();
    closeSpy.mockRestore();
    warnSpy.mockRestore();
  }));
});
