import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImportDialogComponent } from './import-dialog.component';
import { DxDropDownBoxModule, DxTreeViewModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('ImportDialogComponent', () => {
  let component: ImportDialogComponent;
  let fixture: ComponentFixture<ImportDialogComponent>;
  let spyOnUnselectAll: any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DxDropDownBoxModule,
        DxTreeViewModule,
        ImportDialogComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(ImportDialogComponent);
    component = fixture.componentInstance;
    component.isDialogVisible$ = of(true);
    component.treeView = {
      instance: {
        unselectAll() {},
      },
    };

    spyOnUnselectAll = jest.spyOn(component.treeView.instance, 'unselectAll');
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
      expect(component.treeView).toBe(null);
    });

    it('tree view instance is null', () => {
      component.treeView = { instance: null };

      component.onDropDownBoxValueChanged(null);
      expect(component.treeView.instance).toBe(null);
    });

    test.each([<any>null, <any>[]])('tree view instance unselect All is called ', (treeBoxValue) => {
      component.treeView = { instance: { unselectAll() {} } };
      jest.spyOn(component.treeView.instance, 'unselectAll');
      component.treeBoxValue = treeBoxValue;

      component.onDropDownBoxValueChanged(null);
      expect(component.treeView.instance.unselectAll).toHaveBeenCalled();
    });

    it('tree view instance select Item is called ', () => {
      component.treeView = { instance: { selectItem(value) {} } };
      jest.spyOn(component.treeView.instance, 'selectItem');
      component.treeBoxValue = ['dummyValue', 'dummyValue2'];

      component.onDropDownBoxValueChanged(null);
      expect(component.treeView.instance.selectItem).toHaveBeenCalledTimes(component.treeBoxValue.length);
    });
  });

  it('onTreeViewSelectionChanged', () => {
    let event = {
      component: {
        getSelectedNodeKeys() {
          return ['dummyKey'];
        },
      },
    };

    component.onTreeViewSelectionChanged(event);

    expect(component.treeBoxValue.length).toEqual(1);
    expect(component.treeBoxValue[0]).toEqual('dummyKey');
  });
});
