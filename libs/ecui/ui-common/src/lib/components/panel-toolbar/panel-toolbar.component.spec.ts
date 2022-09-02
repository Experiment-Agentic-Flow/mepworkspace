import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { PanelToolbarComponent, PanelToolbarItem } from './panel-toolbar.component';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import { MockMatIconComponent } from 'libs/ecui/utils-common/src/lib/test/test-helper';

describe(PanelToolbarComponent.name, () => {
  let component: PanelToolbarComponent;
  let fixture: ComponentFixture<PanelToolbarComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [MatIconModule, UiCommonModule],
      declarations: [PanelToolbarComponent],
      providers: []
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
     }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PanelToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('toolbarClick', () => {
    setupItems();
    expect(component.expanded).toBeFalsy();
    expect(component.visibleItems.length).toBeTruthy();

    component.toolbarClick('toggle');
    expect(component.expanded).toBeTruthy();

    const spy = spyOn(component.itemClicked, 'emit');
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
    const spy = spyOn(component.itemClicked, 'emit');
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
