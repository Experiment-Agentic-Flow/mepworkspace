import { signal, SimpleChange, SimpleChanges, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxNumberBoxModule, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { Subject, of } from 'rxjs';
import { SavedOverlaysService } from '../../services/saved-overlays.service';
import { SavedOverlaysComponent } from './saved-overlays.component';
import { Drawing, DrawingOverlay } from "@hcworkspace/shared/estimating/drawings/model";
import { MockService } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { DrawingCompareFacade } from '@hcworkspace/shared/estimating/drawing-compare/data-access';

validateDevExtremeLicense();


describe('SavedOverlaysComponent', () => {
  let component: SavedOverlaysComponent;
  let fixture: ComponentFixture<SavedOverlaysComponent>;
  let savedOverlaysService;
  let drawingCompareFacade: DrawingCompareFacade;
  let drawingsApi: DrawingsApi;
  let featureFlagsApi: FeatureFlagsApi;

  const mockOverlay = {
    id: 'mockOverlayId1',
    name: 'mockOverlayName1',
    estimateId: 'mockEstimateId1',
    initialDrawingId: 'mockInitialDrawingId1',
    initialDrawingPath: 'mockInitialDrawingPath1',
    initialDrawingMatrix: {},
    initialDrawingColor: 'red',
    initialDrawingTransparency: 50,
    revisedDrawingId: 'mockRevisedDrawingId1',
    revisedDrawingPath: 'mockRevisedDrawingPath1',
    revisedDrawingMatrix: {},
    revisedDrawingColor: 'blue',
    revisedDrawingTransparency: 50,

  } as DrawingOverlay;

  beforeEach(async () => {
    savedOverlaysService = {
      notifyOverlayClosed$: new Subject<any>(),
    };

    drawingCompareFacade = MockService(DrawingCompareFacade, {
      showNewVersionOverlay$: new Subject<boolean>(),
      toggleNewVersionOverlay: () => {},
      realignDrawingActivated: () => {},
    });
    (drawingCompareFacade as any).activeOverlay = signal(mockOverlay);

    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing$: new Subject<any>(),
      allActiveDrawings$: new Subject<any>(),
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    TestBed.overrideProvider(SavedOverlaysService, { useFactory: () => savedOverlaysService }); // Required when overiding providers at component level.
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        FormsModule,
        ReactiveFormsModule,
        DxTooltipModule,
        DxTemplateModule,
        DxNumberBoxModule,
        DevextremeTestDoublesModule,
      ],
      declarations: [
        SavedOverlaysComponent
      ],
      providers: [
        { provide: SavedOverlaysService, useFactory: () => savedOverlaysService },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        { provide: DrawingCompareFacade, useFactory: () => drawingCompareFacade },
        { provide: DrawingsApi, useFactory: () => drawingsApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SavedOverlaysComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges', () => {
    it('should respond to ngOnChanges', () => {
      const changes = { } as SimpleChanges;
      const nameof = <T>(name: keyof T) => name as string;
      const fieldName = nameof<SavedOverlaysComponent>("overlaysForDrawing");
      const change1 = { } as SimpleChange;
      jest.spyOn(component, 'resetActiveOverlay');

      component.ngOnChanges(changes);
      expect(component.resetActiveOverlay).not.toHaveBeenCalled();

      change1.firstChange = true;
      changes[fieldName] = change1;
      component.ngOnChanges(changes);
      expect(component.resetActiveOverlay).not.toHaveBeenCalled();

      change1.firstChange = false;
      changes[fieldName] = change1;
      change1.currentValue = [];
      change1.previousValue = [];
      component.ngOnChanges(changes);
      expect(component.resetActiveOverlay).not.toHaveBeenCalled();

      change1.firstChange = false;
      changes[fieldName] = change1;
      change1.currentValue = undefined;
      change1.previousValue = [];
      component.ngOnChanges(changes);
      expect(component.resetActiveOverlay).not.toHaveBeenCalled();

      change1.firstChange = false;
      changes[fieldName] = change1;
      change1.currentValue = [];
      change1.previousValue = undefined;
      component.ngOnChanges(changes);
      expect(component.resetActiveOverlay).not.toHaveBeenCalled();

      component.setCurrentOverlayToggleState = (state: boolean) => {};
      component.getCurrentOverlayToggleState = () => { return false };
      change1.currentValue = [{id: "1"}];
      change1.previousValue = [{id: "2"}];
      component.ngOnChanges(changes);
      expect(component.resetActiveOverlay).toHaveBeenCalled();
    });

    it('should restore currentToggledOnId and schedule setCurrentOverlayToggleState(true) on firstChange when activeOverlay matches an overlay', fakeAsync(() => {
      const nameof = <T>(name: keyof T) => name as string;
      const fieldName = nameof<SavedOverlaysComponent>('overlaysForDrawing');
      const change: SimpleChange = {
        firstChange: true,
        currentValue: [mockOverlay],
        previousValue: undefined,
        isFirstChange: () => true,
      };
      jest.spyOn(component, 'setCurrentOverlayToggleState');

      component.ngOnChanges({ [fieldName]: change });

      expect(component.currentToggledOnId).toBe('mockOverlayId1');
      tick();
      expect(component.setCurrentOverlayToggleState).toHaveBeenCalledWith(true);
    }));

    it('should NOT set currentToggledOnId on firstChange when activeOverlay id does not match any overlay', () => {
      const nameof = <T>(name: keyof T) => name as string;
      const fieldName = nameof<SavedOverlaysComponent>('overlaysForDrawing');
      const change: SimpleChange = {
        firstChange: true,
        currentValue: [{ ...mockOverlay, id: 'differentId' }],
        previousValue: undefined,
        isFirstChange: () => true,
      };
      jest.spyOn(component, 'setCurrentOverlayToggleState');

      component.ngOnChanges({ [fieldName]: change });

      expect(component.currentToggledOnId).toBeUndefined();
      expect(component.setCurrentOverlayToggleState).not.toHaveBeenCalled();
    });

    it('should NOT call resetActiveOverlay when currentToggledOnId is still present in the updated overlay list', () => {
      component.currentToggledOnId = 'mockOverlayId1';
      const nameof = <T>(name: keyof T) => name as string;
      const fieldName = nameof<SavedOverlaysComponent>('overlaysForDrawing');
      const change: SimpleChange = {
        firstChange: false,
        previousValue: [{ ...mockOverlay, id: 'oldId' }],
        currentValue: [mockOverlay],
        isFirstChange: () => false,
      };
      jest.spyOn(component, 'resetActiveOverlay');

      component.ngOnChanges({ [fieldName]: change });

      expect(component.resetActiveOverlay).not.toHaveBeenCalled();
    });
  });

  describe('Realign', () => {
    it('should show button when featureRealignDrawingsEnabled is true', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) =>
        signal(flag === 'TruEst_LC_RealignDrawings' ? true : false)
      );
      fixture.detectChanges();
      const realignButtons = fixture.debugElement.queryAll(By.css('.realign-button'));
      realignButtons.forEach(button => {
        expect(button.nativeElement.hidden).toBe(false);
      });
    });

    it('should not show button when featureRealignDrawingsEnabled is false', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) =>
        signal(flag === 'TruEst_LC_RealignDrawings' ? false : true)
      );
      fixture.detectChanges();
      const realignButtons = fixture.debugElement.queryAll(By.css('.realign-button'));
      realignButtons.forEach(button => {
        expect(button.nativeElement.hidden).toBe(true);
      });
    });
  });

  describe('onSelectionChanged', () => {
    it('should not change the selected row when the toggle is changed and not emit selectedItemChanged', () => {
      component.userToggleInProgress = true;
      component.selectedItem = { name: 'Test 1' } as DrawingOverlay;
      component.selectedKeys = [{ name: 'Test 2' } as DrawingOverlay];
      jest.spyOn(component.selectedItemChanged,"emit");

      const event = {
        addedItems: [{ name: 'Test 3' } as DrawingOverlay],
        removedItems: [],
      };
      component.onSelectionChanged(event);

      expect(component.selectedKeys).toEqual([{ name: 'Test 1' } as DrawingOverlay]);
      expect(component.selectedItemChanged.emit).not.toHaveBeenCalled();
    });

    it('should not select the row when the toggle is changed on that row and not emit selectedItemChanged', () => {
      component.userToggleInProgress = true;
      component.selectedItem = undefined;
      component.selectedKeys = [{ name: 'Test 1' } as DrawingOverlay];
      jest.spyOn(component.selectedItemChanged,"emit");

      const event = {
        addedItems: [{ name: 'Test 3' } as DrawingOverlay],
        removedItems: [],
      };
      component.onSelectionChanged(event);

      expect(component.selectedKeys).toEqual([]);
      expect(component.selectedItemChanged.emit).not.toHaveBeenCalled();
    });

    it('should set the selected item to the row that was selected if clicked anywhere but the toggle button and emit selectedItemChanged', () => {
      component.userToggleInProgress = false;
      component.selectedItem = { name: 'Test 1' } as DrawingOverlay;
      component.selectedKeys = [{ name: 'Test 2' } as DrawingOverlay];
      const event = {
        addedItems: [{ name: 'Test 3' } as DrawingOverlay],
        removedItems: [],
      };
      jest.spyOn(component.selectedItemChanged,"emit");

      component.onSelectionChanged(event);

      expect(component.selectedKeys).toEqual([{ name: 'Test 3' } as DrawingOverlay]);
      expect(component.selectedItem).toEqual({ name: 'Test 3' } as DrawingOverlay);
      expect(component.selectedItemChanged.emit).toHaveBeenCalledWith({ name: 'Test 3' } as DrawingOverlay);
    });

    it('should set the selected item to nothing if the row is unselected in the list and emit selectedItemChanged', () => {
      component.userToggleInProgress = false;
      component.selectedItem = { name: 'Test 1' } as DrawingOverlay;
      component.selectedKeys = [];
      const event = {
        addedItems: [],
        removedItems: [],
      };
      jest.spyOn(component.selectedItemChanged,"emit");


      component.onSelectionChanged(event);

      expect(component.selectedItem).toBeNull();
      expect(component.selectedItemChanged.emit).toHaveBeenCalledWith(null);
    });

    it('should change the selected item if a different row is selected if clicked anywhere but the toggle button and emit selectedItemChanged', () => {
      component.userToggleInProgress = false;
      component.selectedItem = { name: 'Test 1' } as DrawingOverlay;
      component.selectedKeys = [
        { name: 'Test 1' } as DrawingOverlay,
        { name: 'Test 3' } as DrawingOverlay,
      ];
      const event = {
        addedItems: [{ name: 'Test 2' } as DrawingOverlay],
        removedItems: [{ name: 'Test 1' } as DrawingOverlay],
      };

      component.onSelectionChanged(event);

      expect(component.selectedItem).toEqual({ name: 'Test 2' } as DrawingOverlay);
      expect(component.selectedKeys).toEqual([{ name: 'Test 2' } as DrawingOverlay]);
    });
  });



  describe('onToggleClick', () => {
    it('should set userToggleInProgress to true and the lastItemClicked to the item id passed in', () => {
      component.userToggleInProgress = false;
      component.lastItemClicked = '12345';

      component.onToggleClick({}, '678910');

      expect(component.userToggleInProgress).toEqual(true);
      expect(component.lastItemClicked).toEqual('678910');
    });
  });

  describe('onToggleValueChanged', () => {
    it(`should set userToggleInProgress to false and the currentOverlay to the component in the event
        and emit showOverlayClicked if the itemId is the actual item that was clicked`, () => {
      component.userToggleInProgress = true;
      component.lastItemClicked = '5678';
      const event = {
        component: { name: 'last item clicked', option: () => true },
        value: true,
      };
      jest.spyOn(component.showOverlayClicked, 'emit');

      component.onToggleValueChanged(event, '5678');

      expect(component.userToggleInProgress).toEqual(false);
      expect(component.currentOverlayToggleComponent).toBe(event.component as any);
      expect(component.showOverlayClicked.emit).toHaveBeenCalledWith({ show: true, overlayId: '5678' });
    });

    it(`should call setCurrentOverlayToggleState when showNewVersionOverlay is true`, () => {
      component.userToggleInProgress = true;
      component.lastItemClicked = '5678';
      component.showNewVersionOverlay = true;
      component.currentOverlayToggleComponent = null;

      const event = {
        component: { name: 'last item clicked', option: () => true },
        value: true,
      };

      jest.spyOn(component.showOverlayClicked, 'emit');
      jest.spyOn(component, 'setCurrentOverlayToggleState');

      component.onToggleValueChanged(event, '5678');

      expect(component.userToggleInProgress).toBe(false);
      expect(component.setCurrentOverlayToggleState).toHaveBeenCalledWith(false);
      expect(component.showOverlayClicked.emit).toHaveBeenCalledTimes(2);
      expect(component.showOverlayClicked.emit).toHaveBeenNthCalledWith(1, { show: false, overlayId: undefined });
      expect(component.showOverlayClicked.emit).toHaveBeenNthCalledWith(2, { show: true, overlayId: '5678' });
      expect(component.currentOverlayToggleComponent).toBe(event.component);
      expect(component.currentToggledOnId).toBe('5678');
    });

    it('should not emit showOverlayClicked twice if the itemId is not the actual item that was clicked', () => {
      component.userToggleInProgress = true;
      component.lastItemClicked = '1234';
      const event = {
        component: { name: 'last item clicked', option: () => false },
        value: true,
      };
      jest.spyOn(component.showOverlayClicked, 'emit');

      component.onToggleValueChanged(event, '5678');

      expect(component.showOverlayClicked.emit).toHaveBeenCalledTimes(0);
    });

    it('should not emit showOverlayClicked twice if the itemId is falsy', () => {
      component.userToggleInProgress = true;
      component.lastItemClicked = '';
      const event = {
        component: { name: 'last item clicked', option: () => false },
        value: true,
      };
      jest.spyOn(component.showOverlayClicked, 'emit');

      component.onToggleValueChanged(event, '');

      expect(component.showOverlayClicked.emit).toHaveBeenCalledTimes(0);
    });

    it('should reset the current overlay use as background value to false if there is a current overlay and it is not the overlay in the event', () => {
      component.userToggleInProgress = true;
      component.currentOverlayToggleComponent = { component: { id: '5678' }, option: () => false };
      let previousOverlayValue = true;
      const event = { component: { id: '1234' } };
      component.lastItemClicked = 'abc';

      component.currentOverlayToggleComponent = {
        option(property, value) {
          previousOverlayValue = value;
          return value;
        },
      };

      component.onToggleValueChanged(event, 'abc');

      expect(previousOverlayValue).toEqual(false);
    });

    it('should not reset the current overlay use as background value to false if there is a current overlay and it is the overlay in the event', () => {
      component.userToggleInProgress = true;
      let previousOverlayValue = true;
      const currentOverlayToggleComponent = {
        option(property, value) {
          previousOverlayValue = value;
          return value;
        },
        id: '1234',
      };
      component.lastItemClicked = '1234';

      const event = {
        component: currentOverlayToggleComponent,
      };
      component.currentOverlayToggleComponent = currentOverlayToggleComponent;

      component.onToggleValueChanged(event, '');

      expect(previousOverlayValue).toEqual(true);
    });

    it('should not reset the current overlay use as background value to false if there is no current overlay', () => {
      component.userToggleInProgress = true;
      let previousOverlayValue = true;
      const event = { component: { id: '1234' } };

      component.onToggleValueChanged(event, '');

      expect(previousOverlayValue).toEqual(true);
    });
  });

  describe('onRealignButtonClick', () => {
    it(`should emit realignDrawingsClicked`, () => {
      const event = {
        name: 'Test 1'
      } as DrawingOverlay;

      jest.spyOn(drawingCompareFacade, 'realignDrawingActivated');
      jest.spyOn(component.realignDrawingsClicked, 'emit');
      component.onRealignButtonClick(event);

      expect(drawingCompareFacade.realignDrawingActivated).toHaveBeenCalledWith({ name: 'Test 1' });
      expect(component.realignDrawingsClicked.emit).toHaveBeenCalled();
    });
  });

  describe('saved overlays service', () => {
    it('should update current overlay if notifyOverlayClosed$ emits', () => {

      let previousOverlayValue = true;

      component.currentOverlayToggleComponent = {
        option(property, value) {
          if (typeof value === "boolean") {
            previousOverlayValue = value;
            return value;
          } else {
            return previousOverlayValue;
          }
        },
      };

      savedOverlaysService.notifyOverlayClosed$.next();

      expect(previousOverlayValue).toEqual(false);
    });
  });

  describe('deselectAll', () => {
    it('should reset the list so no item is toggled and the current overlay is hidden', () => {
      component.selectedItem = { name: 'Test 1' } as DrawingOverlay;
      component.selectedKeys = [{ name: 'Test 2' } as DrawingOverlay];
      let toggleValue = true;
      let toggleProperty = "";
      component.currentOverlayToggleComponent = {
        option(property, value) {
          toggleValue = value;
          toggleProperty = property;
          return value;
        },
      };

      component.deselectAll();

      expect(component.lastItemClicked).toBeUndefined();
      expect(component.currentToggledOnId).toBeUndefined();
      expect(component.selectedKeys).toEqual([]);
      expect(component.selectedItem).toBeNull();
      expect(toggleValue).toBe(false);
      expect(toggleProperty).toEqual('value');
      expect(component.currentOverlayToggleComponent).toBeNull();
    });
  });

  describe('getCurrentOverlayToggleState', () => {
    it('should call toggleNewVersionOverlay', () => {
      jest.spyOn(drawingCompareFacade, 'toggleNewVersionOverlay');

      component.getCurrentOverlayToggleState();

      expect(drawingCompareFacade.toggleNewVersionOverlay).toHaveBeenCalledWith(false);
    });
  });

  describe('New version overlay', () => {
    it('should emit showOverlayClicked with correct overlayId when toggleState is true and newOverlay exists', () => {
      const showNewVersionOverlay$ = drawingCompareFacade.showNewVersionOverlay$ as Subject<boolean>;
      const selectedDrawing$ = drawingsApi.selectedDrawing$ as Subject<Drawing>;
      const activeDrawings$ = drawingsApi.allActiveDrawings$ as Subject<Drawing[]>;
      jest.spyOn(component.showOverlayClicked, 'emit');

      component.overlaysForDrawing = [mockOverlay];

      activeDrawings$.next([{id: 'mockInitialDrawingId2'}] as Drawing[]);
      showNewVersionOverlay$.next(true);
      selectedDrawing$.next({ id: 'mockRevisedDrawingId1' } as Drawing);

      expect(component.currentToggledOnId).toBe('mockOverlayId1');
      expect(component.showOverlayClicked.emit).toHaveBeenCalledWith({ show: true, overlayId: 'mockOverlayId1' });
    });

    it('should NOT emit showOverlayClicked when overlay is from another active drawing', () => {
      const showNewVersionOverlay$ = drawingCompareFacade.showNewVersionOverlay$ as Subject<boolean>;
      const selectedDrawing$ = drawingsApi.selectedDrawing$ as Subject<Drawing>;
      const activeDrawings$ = drawingsApi.allActiveDrawings$ as Subject<Drawing[]>;
      jest.spyOn(component.showOverlayClicked, 'emit');

      component.overlaysForDrawing = [mockOverlay];

      activeDrawings$.next([{id: 'mockInitialDrawingId1'}, {id: 'mockInitialDrawingId2'}] as Drawing[]);
      showNewVersionOverlay$.next(true);
      selectedDrawing$.next({ id: 'mockRevisedDrawingId1' } as Drawing);

      expect(component.currentToggledOnId).toBeUndefined();
      expect(component.showOverlayClicked.emit).not.toHaveBeenCalled();
    });

    it('should NOT emit showOverlayClicked when toggleState is false', () => {
      const showNewVersionOverlay$ = drawingCompareFacade.showNewVersionOverlay$ as Subject<boolean>;
      const selectedDrawing$ = drawingsApi.selectedDrawing$ as Subject<Drawing>;
      jest.spyOn(component.showOverlayClicked, 'emit');

      component.overlaysForDrawing = [mockOverlay];

      showNewVersionOverlay$.next(false);
      selectedDrawing$.next({ id: 'mockRevisedDrawingId1' } as Drawing);

      expect(component.currentToggledOnId).toBeUndefined();
      expect(component.showOverlayClicked.emit).not.toHaveBeenCalled();
    });

    it('should NOT emit showOverlayClicked when newOverlay does not exist', () => {
      const showNewVersionOverlay$ = drawingCompareFacade.showNewVersionOverlay$ as Subject<boolean>;
      const selectedDrawing$ = drawingsApi.selectedDrawing$ as Subject<Drawing>;
      jest.spyOn(component.showOverlayClicked, 'emit');

      component.overlaysForDrawing = [];

      showNewVersionOverlay$.next(true);
      selectedDrawing$.next({ id: 'mockRevisedDrawingId1' } as Drawing);

      expect(component.currentToggledOnId).toBeUndefined();
      expect(component.showOverlayClicked.emit).not.toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next on the unsubscribe subject', () => {
      jest.spyOn(component.unsubscribe, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe.next).toHaveBeenCalled();
    });
  });
});
