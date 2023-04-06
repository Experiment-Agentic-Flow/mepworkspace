import { SimpleChange } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxNumberBoxModule, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { Subject } from 'rxjs';
import { SavedOverlaysService } from '../../services/saved-overlays.service';
import { ExportOverlayPopupComponent } from '../export-overlay-popup/export-overlay-popup.component';
import { SavedOverlaysComponent } from './saved-overlays.component';

describe('SavedOverlaysComponent', () => {
  let component: SavedOverlaysComponent;
  let fixture: ComponentFixture<SavedOverlaysComponent>;
  let savedOverlaysService;

  beforeEach(async () => {
    savedOverlaysService = {
      notifyOverlayClosed$: new Subject(),
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),
        FormsModule,
        ReactiveFormsModule,
        DxTooltipModule,
        DxTemplateModule,
        DxNumberBoxModule,
        DevextremeTestDoublesModule,
      ],
      declarations: [MockComponent(ExportOverlayPopupComponent), SavedOverlaysComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: SavedOverlaysService, useFactory: () => savedOverlaysService },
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

  describe('onSelectionChanged', () => {
    it('should not change the selected row when the toggle is changed', () => {
      component.toggleInProgress = true;
      component.selectedItem = { name: 'Test 1', useAsBackground: false };
      component.selectedKeys = [{ name: 'Test 2', useAsBackground: false }];

      component.onSelectionChanged({ name: 'Test 3', useAsBackground: false });

      expect(component.selectedKeys).toEqual([{ name: 'Test 1', useAsBackground: false }]);
    });

    it('should not select the row when the toggle is changed on that row', () => {
      component.toggleInProgress = true;
      component.selectedItem = undefined;
      component.selectedKeys = [{ name: 'Test 1', useAsBackground: false }];

      component.onSelectionChanged({ name: 'Test 3', useAsBackground: false });

      expect(component.selectedKeys).toEqual([]);
    });

    it('should set the selected item to the row that was selected if clicked anywhere but the toggle button ', () => {
      component.toggleInProgress = false;
      component.selectedItem = { name: 'Test 1', useAsBackground: false };
      component.selectedKeys = [{ name: 'Test 2', useAsBackground: false }];
      const event = {
        addedItems: [{ name: 'Test 3', useAsBackground: false }],
        removedItems: [],
      };

      component.onSelectionChanged(event);

      expect(component.selectedKeys).toEqual([{ name: 'Test 3', useAsBackground: false }]);
      expect(component.selectedItem).toEqual({ name: 'Test 3', useAsBackground: false });
    });

    it('should set the selected item to nothing if the row is unselected in the list ', () => {
      component.toggleInProgress = false;
      component.selectedItem = { name: 'Test 1', useAsBackground: false };
      component.selectedKeys = [];
      const event = {
        addedItems: [],
        removedItems: [],
      };

      component.onSelectionChanged(event);

      expect(component.selectedItem).toBeNull();
    });

    it('should change the selected item if a different row is selected if clicked anywhere but the toggle button ', () => {
      component.toggleInProgress = false;
      component.selectedItem = { name: 'Test 1', useAsBackground: false };
      component.selectedKeys = [
        { name: 'Test 1', useAsBackground: false },
        { name: 'Test 3', useAsBackground: false },
      ];
      const event = {
        addedItems: [{ name: 'Test 2', useAsBackground: false }],
        removedItems: [{ name: 'Test 1', useAsBackground: false }],
      };

      component.onSelectionChanged(event);

      expect(component.selectedItem).toEqual({ name: 'Test 2', useAsBackground: false });
      expect(component.selectedKeys).toEqual([{ name: 'Test 2', useAsBackground: false }]);
    });
  });

  describe('onDeleteClicked', () => {
    it('should emit deleteClicked with the item to delete', () => {
      component.selectedKeys = [{ name: 'Test 2', useAsBackground: false }];
      spyOn(component.deleteClicked, 'emit');

      component.onDeleteClicked();

      expect(component.deleteClicked.emit).toHaveBeenCalledWith({ name: 'Test 2', useAsBackground: false });
    });
  });

  describe('onToggleClick', () => {
    it('should set toggleInProgress to true and the lastItemClicked to the item id passed in', () => {
      component.toggleInProgress = false;
      component.lastItemClicked = '12345';

      component.onToggleClick({}, '678910');

      expect(component.toggleInProgress).toEqual(true);
      expect(component.lastItemClicked).toEqual('678910');
    });
  });

  describe('useAsBackgroundClicked', () => {
    it(`should set toggleInProgress to false and the currentOverlay to the component in the event 
        and emit showOverlayClicked if the itemId is the actual item that was clicked`, () => {
      component.toggleInProgress = true;
      component.lastItemClicked = '5678';
      const event = {
        component: { name: 'last item clicked' },
        value: true,
      };
      spyOn(component.showOverlayClicked, 'emit');

      component.useAsBackgroundClicked(event, '5678');

      expect(component.toggleInProgress).toEqual(false);
      expect(component.currentOverlay).toBe(event.component);
      expect(component.showOverlayClicked.emit).toHaveBeenCalledWith({ show: true, overlayId: '5678' });
    });

    it('should not emit showOverlayClicked if the itemId is not the actual item that was clicked', () => {
      component.toggleInProgress = true;
      component.lastItemClicked = '1234';
      const event = {
        component: { name: 'last item clicked' },
        value: true,
      };
      spyOn(component.showOverlayClicked, 'emit');

      component.useAsBackgroundClicked(event, '5678');

      expect(component.showOverlayClicked.emit).not.toHaveBeenCalled();
    });

    it('should not emit showOverlayClicked if the itemId is falsy', () => {
      component.toggleInProgress = true;
      component.lastItemClicked = '';
      const event = {
        component: { name: 'last item clicked' },
        value: true,
      };
      spyOn(component.showOverlayClicked, 'emit');

      component.useAsBackgroundClicked(event, '');

      expect(component.showOverlayClicked.emit).not.toHaveBeenCalled();
    });

    it('should reset the current overlay use as background value to false if there is a current overlay and it is not the overlay in the event', () => {
      component.toggleInProgress = true;
      component.currentOverlay = { component: { id: '5678' } };
      let previousOverlayValue = true;
      const event = { component: { id: '1234' } };

      component.currentOverlay = {
        option(property, value) {
          previousOverlayValue = value;
        },
      };

      component.useAsBackgroundClicked(event, '');

      expect(previousOverlayValue).toEqual(false);
    });

    it('should not reset the current overlay use as background value to false if there is a current overlay and it is the overlay in the event', () => {
      component.toggleInProgress = true;
      let previousOverlayValue = true;
      const currentOverlay = {
        option(property, value) {
          previousOverlayValue = value;
        },
        id: '1234',
      };
      const event = {
        component: currentOverlay,
      };
      component.currentOverlay = currentOverlay;

      component.useAsBackgroundClicked(event, '');

      expect(previousOverlayValue).toEqual(true);
    });

    it('should not reset the current overlay use as background value to false if there is no current overlay', () => {
      component.toggleInProgress = true;
      let previousOverlayValue = true;
      const event = { component: { id: '1234' } };

      component.useAsBackgroundClicked(event, '');

      expect(previousOverlayValue).toEqual(true);
    });
  });

  describe('onCompareDrawingsButtonClicked', () => {
    it('should emit compareDrawingClicked when compare drawings is clicked', () => {
      spyOn(component.compareDrawingClicked, 'emit');
      component.onCompareDrawingsButtonClicked();

      expect(component.compareDrawingClicked.emit).toHaveBeenCalled();
    });
  });

  describe('deleteOverlayButton', () => {
    it('should be disabled if no row selected', () => {
      component.selectedKeys = [];
      fixture.detectChanges();

      const deleteOverlayButton = fixture.debugElement.query(By.css('#deleteOverlayButton'))
        .nativeElement as HTMLButtonElement;

      expect(deleteOverlayButton.disabled).toBeTrue();
    });

    it('should be enabled if row selected', () => {
      component.selectedKeys = [{ name: 'Test 2', useAsBackground: false }];
      fixture.detectChanges();

      const deleteOverlayButton = fixture.debugElement.query(By.css('#deleteOverlayButton'))
        .nativeElement as HTMLButtonElement;

      expect(deleteOverlayButton.disabled).toBeFalse();
    });
  });

  describe('exportOverlayButton', () => {
    it('should be disabled if no row selected', () => {
      component.selectedKeys = [];
      fixture.detectChanges();

      const exportOverlayButton = fixture.debugElement.query(By.css('#exportOverlayButton'))
        .nativeElement as HTMLButtonElement;

      expect(exportOverlayButton.disabled).toBeTrue();
    });

    it('should be enabled if row selected', () => {
      component.selectedKeys = [{ name: 'Test 2', useAsBackground: false }];
      fixture.detectChanges();

      const exportOverlayButton = fixture.debugElement.query(By.css('#exportOverlayButton'))
        .nativeElement as HTMLButtonElement;

      expect(exportOverlayButton.disabled).toBeFalse();
    });
  });

  describe('saved overlays service', () => {
    it('should update current overlay if notifyOverlayClosed$ emits', () => {
      const overlaysService = TestBed.inject(SavedOverlaysService);

      let previousOverlayValue = true;

      component.currentOverlay = {
        option(property, value) {
          previousOverlayValue = value;
        },
      };

      overlaysService.notifyOverlayClosed$.next();

      expect(previousOverlayValue).toEqual(false);
    });
  });

  describe('export overlay popup functions', () => {
    it('onExportOverlayClicked should set isExportOverlayPopupOpen to true', () => {
      component.isExportOverlayPopupOpen = false;
      component.onExportOverlayClicked();
      expect(component.isExportOverlayPopupOpen).toBeTrue();
    });

    it('onCloseExportOverlayClicked should set isExportOverlayPopupOpen to false', () => {
      component.isExportOverlayPopupOpen = true;
      component.onCloseExportOverlayClicked();
      expect(component.isExportOverlayPopupOpen).toBeFalse();
    });
  });
});
