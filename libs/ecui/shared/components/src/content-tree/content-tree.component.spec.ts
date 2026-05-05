import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ContentTreeComponent } from './content-tree.component';
import { ContentTreeItem, ContentTreeState } from './content-tree-item';

describe('ContentTreeComponent', () => {
  let component: ContentTreeComponent;
  let fixture: ComponentFixture<ContentTreeComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [ContentTreeComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContentTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('checkBoxClicked', () => {
    it('should work with checkboxes', () => {
      buildTree(ContentTreeState.Checkbox);

      expect(component).toBeTruthy();
      expect(component.item.isChecked).toBeFalsy();

      const spy = spyOn(component.itemChecked, 'emit');
      component.checkBoxClicked();
      expect(component.item.isChecked).toBeTruthy();
      expect(spy).toHaveBeenCalled();

      let count = 0;
      component.item.children.forEach(child => {
        if (child.isChecked) {
          count++;
        }
      });
      expect(count).toBe(component.item.children.length);

      const affected = [];
      component.item.children[0].checkBoxClicked(true, affected);
      component.item.children[1].checkBoxClicked(true, affected);
      component.item.children[0].checkBoxClicked(false, affected);
      component.item.children[1].checkBoxClicked(false, affected);

      component.item.children[1].children[0].checkBoxClicked(true, affected);
      component.onItemChecked(affected);
    });

    it('should work with radio buttons', () => {
      const affected = [];
      buildTree(ContentTreeState.Checkbox, false);
      component.item.children[0].checkBoxClicked(true, affected);
      expect(component.item.isChecked).toBeUndefined();
      component.item.children[1].checkBoxClicked(true, affected);
      // else path
      buildTree(ContentTreeState.Basic);
    });
  });

  describe('checkChecked', () => {
    it('should return undefined when child states are mixed',()=>{
      buildTree(ContentTreeState.Basic);
      component.item.children[0].isChecked = undefined;
      expect(component.item.children[0].checkChecked()).toBeTruthy();
      expect(component.item.checkChecked()).toBeUndefined();
    });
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
});
