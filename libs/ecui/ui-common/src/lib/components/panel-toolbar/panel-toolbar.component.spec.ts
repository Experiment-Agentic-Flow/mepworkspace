import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { PanelToolbarComponent, PanelToolbarItem } from './panel-toolbar.component';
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
    fixture = TestBed.createComponent(PanelToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('tooltipPosition should default to bottom', () => {
    expect(component.tooltipPosition()).toBe('bottom');
  });

  it('tooltipPosition should accept custom value', () => {
    fixture.componentRef.setInput('tooltipPosition', 'left');
    fixture.detectChanges();

    expect(component.tooltipPosition()).toBe('left');
  });

  it('toolbarClick', () => {
    setupItems();
    expect(component.expanded).toBeFalsy();
    expect(component.visibleItems.length).toBeTruthy();

    component.toolbarClick('toggle');
    expect(component.expanded).toBeTruthy();

    const spy = jest.spyOn(component.itemClicked, 'emit');
    component.toolbarClick(component.items[0].name);
    expect(spy).toHaveBeenCalled();
    component.sidePanelVisible = false;

    component.toolbarClick('toggle');
    expect(component.expanded).toBeFalsy();

    component.toolbarClick(component.items[0].name);
    expect(spy).toHaveBeenCalled();
    component.sidePanelVisible = true;

    component.items[0].disabled = true;
    component.toolbarClick(component.items[0].name);
    expect(spy).toHaveBeenCalled();
  });

  it('onKeyUpItem', () => {
    setupItems();
    const spy = jest.spyOn(component.itemClicked, 'emit');
    component.onKeyUpItem(
      { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
      component.items[0].name
    );
    expect(spy).toHaveBeenCalled();

    component.onKeyUpItem(
      { key: KeyboardEventKey.ArrowDown, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
      component.items[0].name
    );

    component.onKeyUpItem(
      { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
      component.items[0].name
    );
    expect(spy).toHaveBeenCalled();
  });

  it('should ignore separator items', () => {
    const separator = new PanelToolbarItem();
    separator.name = 'separator';
    separator.isSeparator.set(true);
    component.items = [separator];

    const spy = jest.spyOn(component.itemClicked, 'emit');
    component.toolbarClick(separator.name);

    expect(spy).not.toHaveBeenCalled();
  });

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
