import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ContentTreeComponent } from './content-tree.component';
import { ContentTreeItem, ContentTreeState } from './content-tree-item';

describe('ContentTreeComponent', () => {
  let component: ContentTreeComponent;
  let fixture: ComponentFixture<ContentTreeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContentTreeComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContentTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function buildTree(state: ContentTreeState, useCheckbox?: boolean) {
    component.item = new ContentTreeItem('1', 'A');
    component.item.state = state;
    if (useCheckbox !== undefined) {
      component.item.useCheckbox = useCheckbox;
    }

    let child = new ContentTreeItem('2', 'B');
    child.state = state;
    if (useCheckbox !== undefined) {
      child.useCheckbox = useCheckbox;
    }
    component.item.addChild(child);

    child = new ContentTreeItem('3', 'C');
    child.state = state;
    if (useCheckbox !== undefined) {
      child.useCheckbox = useCheckbox;
    }
    component.item.addChild(child);

    const item = new ContentTreeItem('4', 'D');
    item.state = state;
    if (useCheckbox !== undefined) {
      item.useCheckbox = useCheckbox;
    }
    child.addChild(item);
  }

  describe('checkBoxClicked', () => {
    it('should set isChecked to true and emit all changed items when unchecked item is clicked', () => {
      buildTree(ContentTreeState.Checkbox);
      const emitSpy = jest.spyOn(component.itemChecked, 'emit');

      expect(component.item.isChecked).toBe(false);
      component.checkBoxClicked();

      expect(component.item.isChecked).toBe(true);
      expect(emitSpy).toHaveBeenCalledTimes(1);
      const emittedChanges = emitSpy.mock.calls[emitSpy.mock.calls.length - 1][0] as { id: string; checked: boolean }[];
      expect(emittedChanges.some((c) => c.id === '1' && c.checked === true)).toBe(true);
      expect(emittedChanges.some((c) => c.id === '2' && c.checked === true)).toBe(true);
      expect(emittedChanges.some((c) => c.id === '3' && c.checked === true)).toBe(true);
      expect(emittedChanges.some((c) => c.id === '4' && c.checked === true)).toBe(true);
    });

    it('should propagate check state to all children and grandchildren when parent checkbox is clicked', () => {
      buildTree(ContentTreeState.Checkbox);
      component.checkBoxClicked();

      expect(component.item.children[0].isChecked).toBe(true);
      expect(component.item.children[1].isChecked).toBe(true);
      expect(component.item.children[1].children[0].isChecked).toBe(true);
    });

    it('should set isChecked to false on all descendants and emit when checked item is clicked again', () => {
      buildTree(ContentTreeState.Checkbox);
      component.checkBoxClicked(); // check all
      component.checkBoxClicked(); // uncheck all

      expect(component.item.isChecked).toBe(false);
      expect(component.item.children[0].isChecked).toBe(false);
      expect(component.item.children[1].isChecked).toBe(false);
      expect(component.item.children[1].children[0].isChecked).toBe(false);
    });

    it('should set parent isChecked to undefined when only one child is checked', () => {
      buildTree(ContentTreeState.Checkbox);
      const affected: { id: string; checked: boolean }[] = [];

      component.item.children[0].checkBoxClicked(true, affected);

      expect(component.item.isChecked).toBeUndefined();
      expect(component.item.children[0].isChecked).toBe(true);
      expect(component.item.children[1].isChecked).toBe(false);
    });

    it('should deselect previously checked sibling when a radio button is selected', () => {
      buildTree(ContentTreeState.Checkbox, false);
      const affected: { id: string; checked: boolean }[] = [];

      component.item.children[0].checkBoxClicked(true, affected);
      expect(component.item.children[0].isChecked).toBe(true);
      expect(component.item.children[1].isChecked).toBe(false);

      component.item.children[1].checkBoxClicked(true, affected);
      expect(component.item.children[1].isChecked).toBe(true);
      expect(component.item.children[0].isChecked).toBe(false);
      expect(component.item.isChecked).toBeUndefined();
    });
  });

  describe('onItemChecked', () => {
    it('should emit itemChecked with the provided changed items when called', () => {
      buildTree(ContentTreeState.Checkbox);
      const emitSpy = jest.spyOn(component.itemChecked, 'emit');
      const changed = [
        { id: '2', checked: true },
        { id: '3', checked: false },
      ];

      component.onItemChecked(changed);

      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(changed);
    });
  });

  describe('checkChecked', () => {
    it('should return undefined when child states are mixed', () => {
      buildTree(ContentTreeState.Basic);
      component.item.children[0].isChecked = undefined;
      expect(component.item.children[0].checkChecked()).toBeTruthy();
      expect(component.item.checkChecked()).toBeUndefined();
    });

    it('should return true when all children are checked', () => {
      buildTree(ContentTreeState.Checkbox);
      component.item.children.forEach((child) => {
        child.isChecked = true;
      });

      expect(component.item.checkChecked()).toBe(true);
    });

    it('should return false when all children are unchecked', () => {
      buildTree(ContentTreeState.Checkbox);
      component.item.children.forEach((child) => {
        child.isChecked = false;
      });

      expect(component.item.checkChecked()).toBe(false);
    });
  });
});
