import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule, MatIcon } from '@angular/material/icon';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { MockMatIconComponent } from 'libs/ecui/utils-common/src/lib/test/test-helper';

import { FieldListDropdownComponent } from './field-list-dropdown.component';
import { FieldChooserFieldInfo } from '../field-list/field-list.model';
import { KeyboardEventKey } from '../common/keyboard';

describe(FieldListDropdownComponent.name, () => {
  let component: FieldListDropdownComponent;
  let fixture: ComponentFixture<FieldListDropdownComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule]
    })
      .overrideModule(MatIconModule, {
        remove: {
          declarations: [MatIcon],
          exports: [MatIcon]
        },
        add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
        }
      })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FieldListDropdownComponent);
    component = fixture.componentInstance;
    component.id = 'bscb';
    component.displayCategories = [];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('On selecting an item', () => {
    let item: FieldChooserFieldInfo = new FieldChooserFieldInfo('code', 'Code');
    item.headerName = '';

    component.onSelectedFieldItem(item);
    expect(component.selectedItem).toEqual(item.displayName);
  });

  // TODO: Failing inconsistently in server
  xit('onFocusOut', () => {
    component.selectedItem = undefined;
    component.onFocusOut({} as FocusEvent);

    component.selectedItem = 'Code';
    component.onFocusOut({} as FocusEvent);
    expect(component.searchTextLogic.errorCode).toBeFalsy();

    component.id = undefined || '1';
    component.onFocusOut({} as FocusEvent);
    expect(component.focused).toBeTruthy();

    component.onFocusOut({} as FocusEvent);
  });
  it('else part for onKeyUp', () => {
    component.id = undefined
    component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);
    expect(component.focused).toBeTruthy();
  })

  it('onKeyUp', () => {
    component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);
    fixture.detectChanges();
    expect(component.focused).toBeTruthy();
    

    component.focused = false;
    component.onKeyUp(({ key: KeyboardEventKey.ArrowDown } || { key: KeyboardEventKey.ArrowUp }) as KeyboardEvent);

    component.focused = true;
    const elem = document.getElementsByClassName('field-row');
    elem.item.bind([document.createElement('div')]);
    component.onKeyUp(({ key: KeyboardEventKey.ArrowDown } || { key: KeyboardEventKey.ArrowUp }) as KeyboardEvent);
    expect(component.focused).toBeFalsy();
    expect(component.fieldContainer.fieldContainer.nativeElement).toBeDefined();

    component.focused = undefined;
    component.onKeyUp({ key: KeyboardEventKey.Delete } as KeyboardEvent);
    expect(component.focused).toBeFalsy();

    component.focused = false;
    component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    expect(component.focused).toBeFalsy();

    let element = document.getElementById(component.id + 'List');
    element.classList.add('show');
    component.focused = true;
    component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);

    element = document.getElementById(component.id + 'List');
    element.classList.remove('show');
    component.focused = true;
    component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    expect(component.focused).toBeTruthy();

    component.onKeyUp({ key: KeyboardEventKey.F1 } as KeyboardEvent);
  });

  it('onSelectedFieldIds', () => {
    const key = 'code';
    component.disabledMembers = [...key];
    component.onSelectedFieldIds(key);

    expect(component.selectedItem).toEqual(key);

    component.searchTextLogic.value = 'a';
    component.onSearchedCount(0);
    expect(component.searchTextLogic.hasError).toBeTruthy();
  });

  it('get styles', () => {
    component.inheritBackground = true;
    let color = component.backgroundColor;
    expect(color).toEqual('inherit');

    component.inheritBackground = false;
    component.disabled = true;
    color = component.backgroundColor;
    expect(color).toEqual('#F9F9FB');
  });

  it('on FocusOut',()=>{
    component.onFocusOut({relatedTarget : document.createElement('div') as EventTarget} as FocusEvent);

    const element = document.getElementById(component.id + 'List');
    element.classList.add('show');
    component.onFocusOut(undefined);
    expect(component.focused).toBeFalsy();

  });

  it('on Focus',()=>{
    component.disabledMembers = [''];
    component.onFocus();
    expect(component.focused).toBeTruthy();
  });
});
