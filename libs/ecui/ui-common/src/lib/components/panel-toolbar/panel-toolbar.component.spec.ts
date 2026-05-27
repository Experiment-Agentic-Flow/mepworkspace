import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { PanelToolbarComponent } from './panel-toolbar.component';
import { PanelToolbarItem } from './panel-toolbar-item';
import { UiCommonModule } from '../../ui-common.module';
import { KeyboardEventKey } from '../common/keyboard';

describe(PanelToolbarComponent.name, () => {
  let component: PanelToolbarComponent;
  let fixture: ComponentFixture<PanelToolbarComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [PanelToolbarComponent, UiCommonModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(PanelToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('tooltipPosition', () => {
    it('should default to bottom', () => {
      expect(component.tooltipPosition()).toBe('bottom');
    });

    it('should accept custom value when tooltipPosition input is set', () => {
      fixture.componentRef.setInput('tooltipPosition', 'left');
      fixture.detectChanges();

      expect(component.tooltipPosition()).toBe('left');
    });
  });

  describe('toolbarClick', () => {
    it('should set expanded to true when toggle is called and panel is collapsed', () => {
      expect(component.expanded).toBe(false);

      component.toolbarClick('toggle');

      expect(component.expanded).toBe(true);
    });

    it('should set expanded to false when toggle is called and panel is expanded', () => {
      component.expanded = true;

      component.toolbarClick('toggle');

      expect(component.expanded).toBe(false);
    });

    it('should emit itemClicked with the item name when a valid item is clicked', () => {
      setupItems();
      const spy = jest.spyOn(component.itemClicked, 'emit');

      component.toolbarClick(component.items[0].name);

      expect(spy).toHaveBeenCalledWith(component.items[0].name);
    });

    it('should mark the clicked item as selected when a valid item is clicked', () => {
      setupItems();

      component.toolbarClick(component.items[0].name);

      expect(component.items[0].selected).toBe(true);
    });

    it('should deselect the previously selected item when a new item is clicked', () => {
      setupItems();
      component.items[0].selected = true;

      component.toolbarClick(component.items[1].name);

      expect(component.items[0].selected).toBe(false);
      expect(component.items[1].selected).toBe(true);
    });

    it('should not emit itemClicked when the item is disabled', () => {
      setupItems();
      component.items[0].disabled = true;
      const spy = jest.spyOn(component.itemClicked, 'emit');

      component.toolbarClick(component.items[0].name);

      expect(spy).not.toHaveBeenCalled();
    });

    it('should not emit itemClicked when item is a separator', () => {
      const separator = new PanelToolbarItem();
      separator.name = 'separator';
      separator.isSeparator.set(true);
      component.items = [separator];
      const spy = jest.spyOn(component.itemClicked, 'emit');

      component.toolbarClick(separator.name);

      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('sidePanelVisible', () => {
    it('should deselect the selected item when sidePanelVisible is set to false', () => {
      setupItems();
      component.items[0].selected = true;

      component.sidePanelVisible = false;

      expect(component.items[0].selected).toBe(false);
    });

    it('should keep items selected when sidePanelVisible is set to true', () => {
      setupItems();
      component.items[0].selected = true;

      component.sidePanelVisible = true;

      expect(component.items[0].selected).toBe(true);
    });
  });

  describe('onKeyUpItem', () => {
    it('should emit itemClicked when Enter key is pressed', () => {
      setupItems();
      const spy = jest.spyOn(component.itemClicked, 'emit');

      component.onKeyUpItem(
        { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
        component.items[0].name
      );

      expect(spy).toHaveBeenCalledWith(component.items[0].name);
    });

    it('should emit itemClicked when Space key is pressed', () => {
      setupItems();
      const spy = jest.spyOn(component.itemClicked, 'emit');

      component.onKeyUpItem(
        { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
        component.items[0].name
      );

      expect(spy).toHaveBeenCalledWith(component.items[0].name);
    });

    it('should not emit itemClicked when a non-trigger key is pressed', () => {
      setupItems();
      const spy = jest.spyOn(component.itemClicked, 'emit');

      component.onKeyUpItem(
        { key: KeyboardEventKey.ArrowDown, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
        component.items[0].name
      );

      expect(spy).not.toHaveBeenCalled();
    });
  });

  // Helper
  function setupItems() {
    let item = new PanelToolbarItem();
    item.name = 'estimateInfo';
    item.caption = 'Estimate Info';
    item.icon = 'info';
    component.items.push(item);

    // Hide it later
    item = new PanelToolbarItem();
    item.name = 'estimateWbs';
    item.caption = 'Estimate WBS';
    item.icon = 'wbs_type';
    component.items.push(item);
  }
});
