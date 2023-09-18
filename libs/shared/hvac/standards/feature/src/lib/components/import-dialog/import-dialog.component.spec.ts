import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImportDialogComponent } from './import-dialog.component';
import { DxDropDownBoxModule, DxTreeViewModule } from 'devextreme-angular';
import { of } from 'rxjs';

describe('ImportStandardsPopoverComponent', () => {
  let component: ImportDialogComponent;
  let fixture: ComponentFixture<ImportDialogComponent>;
  let spyOnUnselectAll: any;

  let mockEventTreeViewReady = {
    component: {
      unselectAll() { },
      getDataSource() {
        return {
          items() {
            return [{ name: "dummyName" }]
          }
        }
      },
      element() {
        return {
          querySelectorAll(value) {
            return [{
              addEventListener(value: string, event: () => {}) { }
            }]
          }
        }
      }
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImportDialogComponent],
      imports: [DxDropDownBoxModule, DxTreeViewModule]
    }).compileComponents();

    fixture = TestBed.createComponent(ImportDialogComponent);
    component = fixture.componentInstance;
    component.isDialogVisible$ = of(true);
    component.treeView = {
      instance: {
        unselectAll() {

        }
      }
    }

    spyOnUnselectAll = spyOn(component.treeView.instance, "unselectAll");
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(spyOnUnselectAll).toHaveBeenCalled();
    expect(component.treeBoxValue).toEqual([]);

  });

  describe('onDropDownBoxValueChanged', () => {
    it('tree view null', () => {

      component.treeView = null;

      component.onDropDownBoxValueChanged(null);
      expect(component.treeView).toBe(null)
    });

    it('tree view instance is null', () => {
      component.treeView = { instance: null };

      component.onDropDownBoxValueChanged(null);
      expect(component.treeView.instance).toBe(null)
    });

    [
      null, []
    ].forEach((treeBoxValue) => {
      it('tree view instance unselect All is called ', () => {
        component.treeView = { instance: { unselectAll() { } } };
        spyOn(component.treeView.instance, "unselectAll");
        component.treeBoxValue = treeBoxValue;

        component.onDropDownBoxValueChanged(null);
        expect(component.treeView.instance.unselectAll).toHaveBeenCalled();
      });
    });

    it('tree view instance select Item is called ', () => {
      component.treeView = { instance: { selectItem(value) { } } };
      spyOn(component.treeView.instance, "selectItem");
      component.treeBoxValue = ['dummyValue', 'dummyValue2'];

      component.onDropDownBoxValueChanged(null);
      expect(component.treeView.instance.selectItem).toHaveBeenCalledTimes(component.treeBoxValue.length);
    });
  });

  it('onTreeViewReady', () => {

    component.onTreeViewReady(mockEventTreeViewReady);

    //TODO : fix this test 
   //expect(component.tooltipContent).toEqual("dummyName");
    //expect(component.isVisible).toEqual(true);
  });

  it('onTreeViewSelectionChanged', () => {
    let event = {component:{
      getSelectedNodeKeys(){return ['dummyKey']}
    }}

    component.onTreeViewSelectionChanged(event);

    expect(component.treeBoxValue.length).toEqual(1);
    expect(component.treeBoxValue[0]).toEqual("dummyKey");

    //TODO : fix this test 
   //expect(component.tooltipContent).toEqual("dummyName");
    //expect(component.isVisible).toEqual(true);
  });

});
