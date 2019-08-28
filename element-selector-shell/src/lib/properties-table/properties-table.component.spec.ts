/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  async,
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick
} from '@angular/core/testing';
import { PropertiesTableComponent } from './properties-table.component';
import { of, pipe } from 'rxjs';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import {
  DxListModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxListComponent
} from 'devextreme-angular';
import { By } from '@angular/platform-browser';
import { using } from 'jasmine-test-cases';

import * as util from '@contentselectorworkspacenew/es/util';
import { UtilsService } from 'libs/es/util/src/lib/utils-service';
import { SharedLoadingScreenModule } from 'libs/shared/loading-screen/src/lib/shared-loading-screen.module';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
  MeasureUnit,
  SelectableItem
} from '@contentselectorworkspacenew/es/util';
import { Property } from 'libs/shared/data-access-msds/src/lib/models/property';
import { dispatch } from 'rxjs/internal/observable/pairs';
import { QueryList } from '@angular/core';
import { TOO_MANY_REQUESTS } from 'http-status-codes';

describe('PropertiesTableComponent', () => {
  let component: PropertiesTableComponent;
  let fixture: ComponentFixture<PropertiesTableComponent>;

  const testProperties: Property[] = [
    { propertyName: 'Type' },
    { propertyName: 'Diameter1' },
    { propertyName: 'Diameter2' }
  ];

  const itemMock: SelectableItem = {
    displayValue: 'DN 10',
    value: 'DN10',
    measureUnit: MeasureUnit.DN
  };

  const mockGetManufacturersAndProductLines = jasmine.createSpyObj(
    'DataAccessMsdsService',
    ['getManufacturersAndProductLines']
  );
  mockGetManufacturersAndProductLines.getManufacturersAndProductLines.and.returnValue(
    of([])
  );

  const storeMock = {
    pipe() {
      return of({
        selectablePropertiesHeader: [],
        selectablePropertiesContent: [],
        components: []
      });
    },
    dispatch() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslateModule.forRoot(),
        DxListModule,
        DxTextBoxModule,
        DxTooltipModule,
        SharedLoadingScreenModule,
        HttpClientTestingModule
      ],
      declarations: [PropertiesTableComponent],
      providers: [{ provide: Store, useValue: storeMock }, UtilsService]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PropertiesTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.properties = testProperties;
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize', () => {
    expect(component.loadingScreenSubscription).toBeTruthy();
    expect(component.selectablePropertiesSubscription).toBeTruthy();
  });

  it('test select/deselect event', () => {
    spyOn(component as any, 'selectDeselectElement');
    const event = {
      itemData: itemMock
    };
    const prop: Property = { propertyName: 'Type' };
    (component as any).selectDeselectEvent(event, prop);
    expect((component as any).selectDeselectElement).toHaveBeenCalledWith(
      event.itemData,
      prop.propertyName
    );
  });

  it('test pass focus', fakeAsync(() => {
    // const index = 0;
    // console.log(fixture.debugElement.query(By.css('#text-box' + index)));
    // textBox = Object.assign(
    //   fixture.debugElement.query(By.css('#text-box' + index)).nativeElement
    // );
    // spyOn(textBox, 'focus');
    // component.passFocus(index);
    // jasmine.clock().tick(11);
    // fixture.detectChanges();
    // expect(textBox.focus).toHaveBeenCalled();
    // fixture.whenStable().then(() => {
    //   expect(textBox.focus).toHaveBeenCalled();
    // });
  }));

  it('test reset data and Trimble id', () => {
    spyOn((component as any).storeTrimbleId, 'dispatch');
    component.resetDataAndTrimbleId();

    expect(component.selectedItems).toEqual({});
    expect(component.selectedProperties).toEqual([]);
    expect(component.unselectedProperties).toEqual([]);
    component.properties.forEach(prop => {
      expect(component.searchValuesMap[prop.propertyName]).toEqual('');
    });
  });

  using
    .cases(
      [{ ['Type']: ['TypeTest1', 'TypeTest2'] }, 'Type', false],
      [{ ['Type']: ['TypeTest1', 'TypeTest2'] }, 'Diameter', true]
    )
    .it(
      'test if no productline is selected',
      (selectableProps, propName, expectedResult) => {
        component.selectableProperties = selectableProps;
        spyOn(component, 'noSelectedProductLine').and.callThrough();
        const result = component.noSelectedProductLine(propName);
        expect(component.noSelectedProductLine).toHaveBeenCalled();
        expect(result).toEqual(expectedResult);
      }
    );

  it('test TextBox value changed event', () => {
    spyOn(component, 'onTxtBoxChange').and.callThrough();
    component.isDeselection = true;
    const event = { value: 'FlexPipe' };
    const prop = 'Type';
    component.onTxtBoxChange(event, prop);
    expect(component.isDeselection).toEqual(false);
    expect(component.searchValuesMap[prop]).toEqual(event.value);
  });

  using
    .cases(
      [
        1,
        [{ displayValue: 'DN 10', value: 'DN10', measureUnit: MeasureUnit.DN }]
      ],
      [
        0,
        [
          { displayValue: 'DN 10', value: 'DN10', measureUnit: MeasureUnit.DN },
          { displayValue: 'DN 11', value: 'DN11', measureUnit: MeasureUnit.DN }
        ]
      ],
      [
        1,
        [
          { displayValue: 'DN 10', value: 'DN10', measureUnit: MeasureUnit.DN },
          { displayValue: 'DN 11', value: 'DN11', measureUnit: MeasureUnit.DN }
        ]
      ]
    )
    .it('test try to select on TextBox', (expectedCallTimes, listItems) => {
      component.isDeselection = !expectedCallTimes;
      spyOn(component, 'trySelectOnTextBox').and.callThrough();
      spyOn(component as any, 'hasOneItemLeft').and.returnValue(
        listItems.length === 1
      );
      spyOn(component as any, 'getListComponent').and.returnValue({
        selectedItems: undefined,
        items: listItems
      });
      const index = 0;

      component.trySelectOnTextBox(index);

      expect((component as any).getListComponent).toHaveBeenCalledTimes(
        expectedCallTimes
      );
      expect((component as any).hasOneItemLeft).toHaveBeenCalledTimes(
        expectedCallTimes
      );
    });

  using
    .cases(
      [
        [
          {
            displayValue: 'DN 10',
            value: 'DN10',
            measureUnit: MeasureUnit.DN
          },
          {
            displayValue: 'DN 11',
            value: 'DN11',
            measureUnit: MeasureUnit.DN
          }
        ],
        false
      ],
      [
        [
          {
            displayValue: 'DN 11',
            value: 'DN11',
            measureUnit: MeasureUnit.DN
          }
        ],
        true
      ],
      [undefined, false]
    )
    .it('test if list has one item left', (listItems, expectedResult) => {
      const index = 0;
      spyOn(component as any, 'getListComponent').and.returnValue({
        selectedItems: undefined,
        items: listItems
      });
      spyOn(component as any, 'hasOneItemLeft').and.callThrough();

      const result = (component as any).hasOneItemLeft(index);

      expect(result).toEqual(expectedResult);
    });

  using
    .cases([0, 'dxListMock_1'], [3, undefined])
    .it('test if we get list components', (index, expectedResult) => {
      component.dxListComponents.reset([
        TestBed.createComponent(DxListComponent)
          .componentInstance as DxListComponent,
        TestBed.createComponent(DxListComponent)
          .componentInstance as DxListComponent
      ]);
      spyOn(component.dxListComponents, 'toArray').and.returnValue([
        'dxListMock_1',
        'dxListMock_2'
      ]);
      const result = (component as any).getListComponent(index);

      expect(result).toEqual(expectedResult);
    });

  using
    .cases([itemMock, 'Diameter1', false], [itemMock, 'Diameter1', true])
    .it(
      'test if element is selected/deselected',
      (selectedItem, propName, isDeselect) => {
        component.searchValuesMap[propName] = selectedItem.value;
        component.isDeselection = isDeselect;
        spyOn(component as any, 'selectDeselectElement').and.callThrough();
        spyOn(component as any, 'updateSelection');
        spyOn(component as any, 'checkIfAllPropertiesAreSelected');
        spyOn(component as any, 'filterDisplayedLists');
        spyOn(component as any, 'makePreselectionAndSortLists');

        (component as any).selectDeselectElement(selectedItem, propName);

        const expectedResult = { value: selectedItem, property: propName };
        expect(component.selectedItem).toEqual(expectedResult);
        expect((component as any).updateSelection).toHaveBeenCalledTimes(1);
        expect(
          (component as any).checkIfAllPropertiesAreSelected
        ).toHaveBeenCalledTimes(1);
        expect((component as any).filterDisplayedLists).toHaveBeenCalledTimes(
          1
        );
        expect(
          (component as any).makePreselectionAndSortLists
        ).toHaveBeenCalledTimes(1);
        if (isDeselect) {
          expect(component.searchValuesMap[propName]).toEqual(
            component.emptyString
          );
        }
      }
    );

  using
    .cases(
      //selected item is undefined
      [
        { value: undefined, property: 'None' },
        { value: itemMock, property: 'Type' },
        { isDeselect: false, selectedItem: itemMock }
      ],
      //selected item is not the same
      [
        { value: { ...itemMock, value: 'Test' } },
        { value: itemMock, property: 'Type' },
        { isDeselect: false, selectedItem: itemMock }
      ],
      //item is deselected
      [
        { value: itemMock, property: 'Type' },
        { value: itemMock, property: 'Type' },
        {
          isDeselect: true,
          selectedItem: {
            value: undefined,
            sortingValue: undefined,
            displayValue: undefined,
            measureUnit: MeasureUnit.none
          }
        }
      ]
    )
    .it(
      'test if selection is updated',
      (selectedItem, item, expectedResult) => {
        component.selectedItems[selectedItem.property] = selectedItem.value;
        component.selectedItem = item;

        (component as any).updateSelection();

        expect(component.selectedItems[item.property]).toEqual(
          expectedResult.selectedItem
        );
        expect(component.isDeselection).toEqual(expectedResult.isDeselect);
      }
    );
});
