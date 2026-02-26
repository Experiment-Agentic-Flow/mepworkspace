import { CommonModule } from '@angular/common';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MEPColumnPickerComponent } from './column-picker.component';
import { ColumnPickerItem } from './column-picker-item.model';

describe('MEPColumnPickerComponent', () => {
  let component: MEPColumnPickerComponent;
  let fixture: ComponentFixture<MEPColumnPickerComponent>;
  let mockTestData: ColumnPickerItem[];

  beforeEach(waitForAsync(() => {
    mockTestData = [
      {
        key: '1',
        text: 'Parent 1',
        isSelected: false,
        isIndeterminate: false,
        expanded: false,
        children: [
          {
            key: '1-1',
            text: 'Parent 1-1',
            isSelected: false,
            isIndeterminate: true,
            parentKey: '1',
            expanded: false,
            children: undefined,
          },
          {
            key: '1-2',
            text: 'Parent 1-2',
            isSelected: true,
            isIndeterminate: false,
            parentKey: '1',
            expanded: false,
            children: undefined,
          },
        ],
      },
      {
        key: '2',
        text: 'Item 2',
        isSelected: false,
        isIndeterminate: false,
        expanded: false,
        children: undefined,
      },
    ];

    TestBed.configureTestingModule({
      imports: [
        CommonModule,
        DevextremeTestDoublesModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      declarations: [MEPColumnPickerComponent],
      providers: [
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MEPColumnPickerComponent);
    component = fixture.componentInstance;
    component.items = mockTestData;
    fixture.detectChanges();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(MEPColumnPickerComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('Height', () => {
    it('should set the max height when specified', () => {
      const fixture = TestBed.createComponent(MEPColumnPickerComponent);
      fixture.componentInstance.maxHeight = '400px';
      fixture.detectChanges();

      const container = fixture.debugElement.query(By.css("[data-test='itemsContainer']"))
        .nativeElement as HTMLDivElement;
      expect(container.style.maxHeight).toEqual('400px');
    });
  });

  describe('select item', () => {
    it('should select item and its children when item is selected', () => {
      component.onItemCheckChanged(mockTestData[0], { target: {} });

      expect(mockTestData[0].isSelected).toBeTrue();
      expect(mockTestData[0].children[0].isSelected).toBeTrue();
    });

    it('should select item when item is selected and item has no children', () => {
      component.onItemCheckChanged(mockTestData[0].children[0], { target: {} });

      expect(mockTestData[0].isSelected).toBeTrue();
      expect(mockTestData[0].isIndeterminate).toBeFalse();
    });
  });

  describe('deselect item', () => {
    it('should prevent deselecting the last selected parent item ', () => {
      mockTestData[0].isSelected = true;
      const event = { target: { checked: false } };
      component.onItemCheckChanged(mockTestData[0], event);

      expect(mockTestData[0].isSelected).toBeTrue();
      expect(mockTestData[0].isIndeterminate).toBeTrue();
      expect(event.target.checked).toBeTrue();
    });

    it('should set item as not indeterminate when it has no children checked and all the other root level items are unselected', () => {
      mockTestData[0].isSelected = true;
      mockTestData[0].children = [];
      component.onItemCheckChanged(mockTestData[0], { target: {} });

      expect(mockTestData[0].isIndeterminate).toBeFalse();
    });

    it('should deselect item and its children when item is deselected', () => {
      mockTestData[0].isSelected = true;
      component.items.push({
        key: '4',
        text: 'Item 4',
        isSelected: true,
        isIndeterminate: false,
        parentKey: '4',
        expanded: false,
        children: [],
      });
      component.onItemCheckChanged(mockTestData[0], { target: {} });

      expect(mockTestData[0].isSelected).toBeFalse();
      expect(mockTestData[0].children[0].isSelected).toBeFalse();
    });

    it('should not deselect item when parent is selected with one selected child', () => {
      mockTestData[0].isSelected = true;
      const event = { target: { checked: false } };

      component.onItemCheckChanged(mockTestData[0].children[1], event);

      expect(mockTestData[0].children[1].isSelected).toBeTrue();
      expect(event.target.checked).toBeTrue();
    });

    it('should deselect parent when all children are unselected', () => {
      component.items.push(
        {
          key: '5',
          text: 'Item 5',
          isSelected: true,
          isIndeterminate: false,
          parentKey: '5',
          expanded: false,
          children: [],
        },
        {
          key: '6',
          text: 'Item 6',
          isSelected: true,
          isIndeterminate: false,
          parentKey: '6',
          expanded: false,
          children: [],
        }
      );
      component.onItemCheckChanged(mockTestData[0].children[1], { target: {} });

      expect(mockTestData[0].children[1].isSelected).toBeFalse();
      expect(mockTestData[0].children[1].isIndeterminate).toBeFalse();
    });
  });
});
