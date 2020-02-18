import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEstimateItemComponent } from './add-estimate-item.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { RouterTestingModule } from '@angular/router/testing';
import { EstimateClItemRowComponent } from './estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { EstimateWbsItemContainerComponent } from './estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { EstimateWbsItemRowComponent } from './estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { TakeoffItemsComponent } from './takeoff-items/takeoff-items.component';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { of } from 'rxjs';
import { costLibrariesFacadeStub } from '../../../../../twine-libraries/src/lib/components/costlibraries/viewcostlibraries/viewcostlibraries.component.spec';
import { CostLibrariesFacade, SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { CostLibraryService } from '../../../../../twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { Key } from 'wijmo/wijmo';
import { EstimateWbsItem, EstimateTakeOffItem } from './add-estimate-item';
import { ElementRef } from '@angular/core';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { CostLibraryDto } from '@hcworkspace/twine-persist';

describe('AddEstimateItemComponent', () => {
  let component: AddEstimateItemComponent;
  let fixture: ComponentFixture<AddEstimateItemComponent>;

  beforeEach(async(() => {
    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return of([]);
      },
      get deletedWbsType$() {
        return of([]);
      },
      get getUpdated$() {
        return of(undefined);
      },
      get getSelectedWbsTypes$() {
        return of(undefined);
      },
      clearSelectedWbsTypes() {},
      clearDeletedWbsType() {},
      loadAllSystemWbses() {},
      selectWbsTypes() {},
      deleteWbsType() {},
      updateWbsType() {}
    };

    const costLibraryServiceStub = <any>{
      getLibraryForSpreadsheet(id: string) {
        return of({ items: undefined });
      }
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        TranslocoModule,
        StoreModule.forRoot({}),
        TranslocoLocaleModule.init()
      ],
      declarations: [
        AddEstimateItemComponent,
        EstimateClItemRowComponent,
        TakeoffItemsComponent,
        EstimateWbsItemRowComponent,
        EstimateWbsItemContainerComponent
      ],
      providers: [
        { provide: Store },
        {
          provide: SystemwbsesFacade,
          useFactory: () => systemWbsesFacadeStub
        },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: TwinePersistConfigService, useValue: {} },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEstimateItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check keypress', () => {
    let event = { keyCode: Key.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    let index: number;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new EstimateTakeOffItem(), index);
    component.addItemToTakeOff(new EstimateTakeOffItem());
    expect(component.addItemToTakeOff).toBeTruthy();
    fixture.detectChanges();
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();

    event = { keyCode: Key.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new EstimateTakeOffItem(), index);
    component.addItemToTakeOff(new EstimateTakeOffItem());
    expect(component.addItemToTakeOff).toBeTruthy();
    fixture.detectChanges();
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();

    event = { keyCode: Key.Up, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new EstimateTakeOffItem(), index);
    component.addItemToTakeOff(new EstimateTakeOffItem());
    expect(component.addItemToTakeOff).toBeTruthy();
    fixture.detectChanges();
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });

  it('should check onkeypress1', () => {
    component.onKeyAddAttributes({ keyCode: Key.Enter } as KeyboardEvent);
    component.onAddAttributes();
    expect(component.onAddAttributes).toBeTruthy();
    fixture.detectChanges();

    component.onKeyAddAttributes({ keyCode: Key.Space } as KeyboardEvent);
    component.onAddAttributes();
    expect(component.onAddAttributes).toBeTruthy();
    fixture.detectChanges();
  });

  it('should check onKeypress2', () => {
    component.onKeyAddAttributes({ keyCode: Key.Up } as KeyboardEvent);
    component.onAddAttributes();
    expect(component.onAddAttributes).toBeTruthy();
    fixture.detectChanges();
  });

  it('should check additemtotakeoff', () => {
    component.takeOffList = [];
    let item = new EstimateTakeOffItem();
    item.code = 'Item 1';
    component.divTakeOffList = undefined;
    component.addItemToTakeOff(item);
    expect(component.takeOffList.length).toBe(1);
    expect(component.takeOffList[0].code).toBe('Item 1');

    component.selectedEstimateWbsItem = new EstimateWbsItem();
    component.selectedEstimateWbsItem.code = 'Wbs 1';
    let item1 = new EstimateTakeOffItem();
    item1.code = 'Item 2';
    component.divTakeOffList = { nativeElement: undefined } as ElementRef;
    component.addItemToTakeOff(item1);
    expect(component.takeOffList.length).toBe(2);
    expect(component.takeOffList[1].code).toBe('Wbs 1:Item 2');
  });

  it('should check estimateCostLibraryChanged and estimateWbsChanged', () => {
    component.allWbsTypes = [];
    component.costLibraries = [];

    let systemWbsesFacadeStub = TestBed.get(SystemwbsesFacade);
    let selectWbsTypes = spyOn(systemWbsesFacadeStub, 'selectWbsTypes');
    let costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
    component.costLibraries.push(costLibrary);

    let wbsType = new WbsTypeDto();
    wbsType.id = '1';
    wbsType.rootWorkBreakDownTypeId = '2';
    component.allWbsTypes.push(wbsType);

    component.estimateCostLibraryChanged('1');
    expect(component.selectedWbsTypeId).toBe('1');
    expect(selectWbsTypes).toHaveBeenCalledWith('2');

    //estimateWbsChanged
    component.estimateWbsChanged(undefined);
    expect(component.selectedWbsTypeId).toBe('1');
    component.clear();
    component.initialize();
    // spyOn(document, 'getElementById').and.callFake(arg =>{
    //   if(arg === 'addEstimateItemCostLibrariesButton'){
    //     return undefined;
    //   }
    // });
    // component.initialize();
  });
});
