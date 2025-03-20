import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';
import {
  CostLibraryConfig
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  CostLibraryItemService, CostLibraryService
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsItemRowComponent } from './wbs-item-row.component';
import { WbsItemsContainerComponent } from '../wbs-items-container/wbs-items-container.component';
import { WbsSettingsComponent } from '../wbs-settings/wbs-settings.component';
import { WbsSettingsLevelComponent } from '../wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WbsComponent } from '../../containers/wbs/wbs.component';
import { ElementRef } from '@angular/core';
import { EditingWbsRow } from '../../../../../data-access/src/lib/models/wbs-model';
import { WbsItem, WbsType, WbsHierarchy } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsTypeClients } from '../../../../../data-access/src/lib/models/dto/wbstype';
import { MEPEstimateDto, SharedEstimateService, EstimateService, EstimateTotalsService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { Estimate, EstimateDataAccess, EstimateDataSource, WbsHierarchy as WbsHierarchyEstimate, WbsType as WbsTypeEstimate, WbsItem as EstimateWbsItem, EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { EstimatesConfig } from '@hcworkspace/ecui/shared/estimates/data-access';
import { TextInputComponent, MoreKeys, KeyboardEventKey, TextInputLogic, MoreMenuComponent, TextInputErrorComponent, BsSimpleModalComponent, BsConfirmModalComponent, PrimaryButtonComponent, SuggestionSelection, UnitSearchType, NameSearchType } from '@hcworkspace/ecui/ui-common';
import { MockComponent } from 'ng-mocks';
import { UnitDto } from "@hcworkspace/ecui/shared/units/data-access";
import { UnitRepository } from "@hcworkspace/ecui/shared/units/data-access";
import { KeyQuantityType } from "@hcworkspace/ecui/shared/keyquantitytypes/data-access";
import { WbsLoadSaveService, WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

describe('WbsItemsRowComponent', () => {
  let component: WbsItemRowComponent;
  let fixture: ComponentFixture<WbsItemRowComponent>;
  let estimate: Estimate;

  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of([]);
    }
  };
  beforeEach(async() => {
    const libraryItemsFacadeStub: CostLibraryItemService = <any>{
      checkWbsIsInUse() {}
    };

    const costLibraryServiceStub: CostLibraryService = <any>{
      checkWbsIsInUse() {}
    };

    const estimateServiceStub = <any>{
      get() { return of([]); }
    }
    const estimateTotalsServiceStub = <any>{

    }
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({})
      ],
      declarations: [
        WbsComponent,
        WbsItemsContainerComponent,
        WbsItemRowComponent,
        WbsSettingsComponent,
        WbsSettingsLevelComponent, MockComponent(MoreMenuComponent), TextInputComponent, TextInputErrorComponent, BsSimpleModalComponent, BsConfirmModalComponent, PrimaryButtonComponent, 
      ],
      providers: [
        { provide: Store },
        WbsLoadSaveServiceStub.provide(),        
        { provide: CostLibraryItemService, useFactory: () => libraryItemsFacadeStub },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: EstimatesConfig, useValue: {} },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: CostLibraryItemService, useFactory: () => libraryItemsFacadeStub },
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimateTotalsService, useFactory: () => estimateTotalsServiceStub}
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsItemRowComponent);
    component = fixture.componentInstance;
    let wbsItem = new WbsItem();
    let wbsRow = new EditingWbsRow(wbsItem);

    component.setWbs = null;
    component.setWbs = wbsRow;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call ngOnInit', () => {
    component.wbsRow = undefined;
    component.setTextCode = new TextInputComponent(null);
    component.setTextName = new TextInputComponent(null);
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    const wbs = new WbsItem();
    wbs.name = 'wbs1';
    wbs.id = '01';
    wbs.code = '001';

    component.setTextCode = new TextInputComponent(null);
    component.setTextName = new TextInputComponent(null);

    component.wbsRow = new EditingWbsRow(wbs);
    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.nameLogic.setInitialValue('wbs1');
    component.wbsRow.codeLogic.setInitialValue('001');
    component.wbsRow.lastFocusElement = ({ relatedTarget: new EventTarget() } as FocusEvent).relatedTarget as HTMLElement;
    fixture.detectChanges();
    component.wbsRowItem = {
      nativeElement: {
        style: { width: '', minWidth: '' },
        contains: () => {
          return null;
        }
      }
    } as ElementRef;

    spyOnProperty(wbsLoadSaveStub, 'wbsItemCreated$', 'get').and.returnValue(of(wbs) as any);
    const spy = spyOn(component, 'wbsItemCreateSucceeded');

    wbs.id = '01';
    wbs.lastModified = new Date();
    wbs.lastModifiedBy = 'user 1';

    spyOnProperty(wbsLoadSaveStub, 'wbsItemUpdated$', 'get').and.returnValue(of({wbsItem: wbs, patch: new JsonPatch()}) as any);

    const sharedEstimateService = TestBed.inject(SharedEstimateService);
    const estimate = new Estimate('1', 'Test Est');
    spyOnProperty(sharedEstimateService, 'sharedEstimate$', 'get').and.returnValue(of(estimate) as any);

    // const mepEstimate = new MEPEstimateDto();
    // spyOnProperty(sharedEstimateService, 'mepEstimate$', 'get').and.returnValue(of(mepEstimate));

    component.wbsRow.codeInput = new TextInputComponent(null);
    component.wbsRow.codeInput.input = { nativeElement: document.createElement('input') as HTMLElement } as ElementRef;
    
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
    expect(component.wbsRow.estimate).toBe(estimate);
    //expect(component.mepEstimate).toBe(mepEstimate);
    expect(component.wbsRow.codeInput.input.nativeElement.focus).toBeTruthy();
  });


  it('should wbsItemCreateSucceeded', () => {
    let wbsItem = new WbsItem();
    wbsItem.id = "1";
    let wbsRow = new EditingWbsRow(wbsItem);
    component.wbsRow = wbsRow;

    wbsItem.code = "code1";
    component.wbsRow.codeLogic.value = "code2";
    component.wbsRow.codeLogic.dirty = true;
    component.wbsItemCreateSucceeded(wbsRow.wbs);
    expect(component.wbsRow.codeLogic.dirty).toBe(false);

    wbsItem.name = "name1";
    component.wbsRow.nameLogic.value = "name2";
    component.wbsRow.nameLogic.dirty = true;
    component.wbsItemCreateSucceeded(wbsRow.wbs);
    expect(component.wbsRow.nameLogic.dirty).toBe(false);

    wbsItem.unit = "unit1";
    component.wbsRow.unitLogic.value = "unit2";
    component.wbsRow.unitLogic.dirty = true;
    component.wbsItemCreateSucceeded(wbsRow.wbs);
    expect(component.wbsRow.unitLogic.dirty).toBe(false);

    wbsItem.keyQuantityType = "kqt1";
    component.wbsRow.keyQuantityTypeLogic.dirty = true;
    component.wbsRow.keyQuantityTypeLogic.value = "kqt2";
    component.wbsItemCreateSucceeded(wbsRow.wbs);    
    expect(component.wbsRow.keyQuantityTypeLogic.dirty).toBe(false);
  });


  it('should wbsItemCreated$', () => {
    let wbsItem = new WbsItem();
    wbsItem.id = "1";
    let wbsRow = new EditingWbsRow(wbsItem);
    const spy = spyOn(component, 'wbsItemCreateSucceeded').and.callThrough();
    component.wbsRow = wbsRow;
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    spyOnProperty(wbsLoadSaveStub, 'wbsItemCreated$', 'get').and.returnValue(of(wbsRow.wbs) as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should wbsItemCreateFailed$', () => {
    let wbsItem = new WbsItem();
    wbsItem.id = "1";
    let wbsRow = new EditingWbsRow(wbsItem);
    const spy = spyOn(component.wbsLoadSave, 'clearCreateWbsItemFailed').and.callThrough();
    component.wbsRow = wbsRow;
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    const failure: {id: string, error: { error: { status: number}}} = { id: wbsRow.wbs.id, error: { error: { status: 404}} }
    spyOnProperty(wbsLoadSaveStub, 'wbsItemCreateFailed$', 'get').and.returnValue(of(failure) as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should wbsItemUpdated$', () => {
    let wbsItem = new WbsItem();
    wbsItem.id = "1";
    let wbsRow = new EditingWbsRow(wbsItem);
    const spy = spyOn(component, 'wbsItemUpdateSucceeded').and.callThrough();
    component.wbsRow = wbsRow;
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    spyOnProperty(wbsLoadSaveStub, 'wbsItemUpdated$', 'get').and.returnValue(of({wbsItem: wbsItem, patch: new JsonPatch()}) as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should wbsItemUpdateFailed$', () => {
    let wbsItem = new WbsItem();
    wbsItem.id = "1";
    let wbsRow = new EditingWbsRow(wbsItem);
    const spy = spyOn(component.wbsLoadSave, 'clearUpdateWbsItemFailed').and.callThrough();
    component.wbsRow = wbsRow;
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    const failure: {id: string, error: { error: { status: number}}} = { id: wbsRow.wbs.id, error: { error: { status: 404}} }
    spyOnProperty(wbsLoadSaveStub, 'wbsItemUpdateFailed$', 'get').and.returnValue(of(failure) as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });  

  it('should wbsItemDeleteFailed$', () => {
    let wbsItem = new WbsItem();
    wbsItem.id = "1";
    let wbsRow = new EditingWbsRow(wbsItem);
    const spy = spyOn(component.wbsLoadSave, 'clearDeleteWbsItemFailed').and.callThrough();
    component.wbsRow = wbsRow;
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    const failure: {id: string, error: { error: { status: number}}} = { id: wbsRow.wbs.id, error: { error: { status: 404}} }
    spyOnProperty(wbsLoadSaveStub, 'wbsItemDeleteFailed$', 'get').and.returnValue(of(failure) as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });  

  it('should wbsItemDeleted$', () => {
    let wbsHierarchy = WbsHierarchy.createSimpleHierarchy("test");
    let wbsType = wbsHierarchy.wbsTypes[0];
    let wbsItem = wbsType.wbsItems[0];
    let wbsRow = new EditingWbsRow(wbsItem);
    const spy = spyOn(component.wbsLoadSave, 'clearDeletedWbsItem').and.callThrough();
    component.wbsRow = wbsRow;
    component.deleteWbsItemId = wbsRow.wbs.id;
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    spyOnProperty(wbsLoadSaveStub, 'wbsItemDeleted$', 'get').and.returnValue(of({wbsItemId: wbsItem.id, wwbsTypeId: wbsType.id}) as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });  

  it('should validate code key', () => {
    component.wbsRow.codeLogic.value = 'abcdefghijklmnopqrstuvwxyzabcde';
    component.wbsRow.nameLogic.value = 'name';
    component.wbsRow.nameLogic.errorCode = "wbsItemNameAlreadyExists";
    component.validateCodeKey();

    component.wbsRow.nameLogic.errorCode = "wbsItemNameAlreadyExists";
    expect(component.wbsRow.codeLogic.errorCode).toBeTruthy();
    component.setErrorId();
  });

  it('should validate name key', () => {
    component.wbsRow.nameLogic.value =
      'abcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmno';
    component.validateNameKey();
    expect(component.wbsRow.nameLogic.errorCode).toBeTruthy();
    component.setErrorId();
  });

  it('should validate onKeyUp Expand or collapse', () => {
    component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);

    component.wbsRow.codeLogic.setInitialValue('Largest name to validate the maximum length');
    component.wbsRow.codeLogic.errorCode = 'fieldMustBeFewerChars';
    EditingWbsRow.errorId = 'error';
    component.onExpandOrCollapseClick();

    component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    component.wbsRow.codeLogic.setInitialValue('new');
    component.wbsRow.codeLogic.errorCode = '';
    component.wbsRow.isCreateSaving = true;
    component.wbsRow.wbs = undefined;
    component.onExpandOrCollapseClick();
    fixture.detectChanges();

    EditingWbsRow.errorId = 'error';
    component.onExpandOrCollapseClick();

    component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Space } as KeyboardEvent);
    component.onExpandOrCollapseClick();
    fixture.detectChanges();

    component.wbsRow.editingWbsRowParent = new EditingWbsRow(new WbsItem());
    component.wbsRow.editingWbsRowParent.children = [];
    const siblings = component.getSiblingWbses;
    component.wbsRowItem = undefined;
    component.onExpandOrCollapseClick();

    component.wbsRow.isNewWbsRow = true;
    component.wbsRowItem = { nativeElement: document.createElement('div') as EventTarget } as ElementRef;
    component.onExpandOrCollapseClick();
    expect(component.wbsRow.isExpanded).toBeFalsy();
    expect(component.isDisabledCodeName()).toBe(true);
  });

  it('should validate onKeyPress Wbs Control', () => {
    component.onKeyPressWbsRowControl({
      key: KeyboardEventKey.ArrowUp,
      preventDefault: () => {},
      stopPropagation: () => {}
    } as KeyboardEvent);

    let event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const spy= spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPressWbsRowControl(event);

    expect(spy).toHaveBeenCalled();
  });

  it('it should validate code and description empty', () => {
    component.wbsRow.codeLogic.value = '';
    component.wbsRow.nameLogic.value = '';
    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.id = "notblank"
    component.checkCodeAndDescriptionEmpty();
    expect(component.wbsRow.nameLogic.errorCode).toBeTruthy();
    component.wbsRow.nameLogic.errorCode = 'eitherWbsItemCodeOrItemNameIsRequried';
  });

  it('on tab add child event', () => {
    const wbsType = new WbsType();
    wbsType.id = "1";
    wbsType.code = "001";
    wbsType.name = "wbs";

    wbsType.wbsHierarchyId = 'wbs1';
    wbsType.order = 1;
    component.wbsTypes = [ wbsType ];

    component.wbsRow.isNewWbsRow = true;    

    component.onTabAddChildLevel({ key: KeyboardEventKey.Space } as KeyboardEvent);
    component.addChildLevels();
    expect(component.addChildLevels).toBeTruthy();
    fixture.detectChanges();

    component.onTabAddChildLevel({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    component.addChildLevels();
    expect(component.addChildLevels).toBeTruthy();
    fixture.detectChanges();

    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.id = '1';
    component.wbsRow.levelNumber = 0;
    component.wbsRow.codeLogic.setInitialValue('001');
    const wbs = new EditingWbsRow(new WbsItem());
    wbs.wbs.name = 'wbs1';
    wbs.wbs.id = '01';
    wbs.wbs.code = '001';
    component.wbsRow.children.push(wbs);
    component.allWbsRows = new Array<EditingWbsRow>();


    component.onTabAddChildLevel(({ key: KeyboardEventKey.Enter } as unknown) as KeyboardEvent);
    component.addChildLevels();
    component.wbsRow.isExpanded = false;

    expect(component.addChildLevels).toBeTruthy();
  });

  it('should set id and isNewWbsRow as true when adding child levels', () => {
    const wbsType = new WbsType();
    wbsType.id = "1";
    wbsType.code = "001";
    wbsType.name = "wbs";
    wbsType.wbsHierarchyId = 'wbs1';
    wbsType.order = 1;
    component.wbsTypes = [ wbsType ];

    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.id = '1';
    component.wbsRow.levelNumber = 0;
    component.wbsRow.codeLogic.setInitialValue('001');
    component.wbsRow.children = [];
    component.allWbsRows = [];

    component.addChildLevels();

    expect(component.wbsRow.children.length).toBeGreaterThan(0);
    expect(component.wbsRow.children[0].isNewWbsRow).toBeTruthy();
    expect(component.wbsRow.children[0].wbs.id).toBeDefined();
  });

  it(' should validate name blur', () => {
    const wbsRow = new EditingWbsRow(new WbsItem());
    wbsRow.wbs.id = '2';
    wbsRow.nameLogic.setInitialValue('1');

    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.id = '1';
    component.wbsRow.nameLogic.setInitialValue('1       ');

    component.parentWbsRows = [component.wbsRow, wbsRow];
    expect(component.wbsRow.nameLogic.validateBlur()).toBeFalsy();
    expect(component.isDisabledCodeName()).toBe(false);
  });

  it(' should validate code blur', () => {
    const wbsRow = new EditingWbsRow(new WbsItem());
    wbsRow.wbs.id = '2';
    wbsRow.codeLogic.setInitialValue('1');

    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.id = '1';
    component.wbsRow.codeLogic.setInitialValue('1       ');

    component.parentWbsRows = [component.wbsRow, wbsRow];
    component.wbsRow.codeLogic.validateBlur();

    component.wbsRow.codeLogic.setInitialValue('11');
    expect(component.wbsRow.codeLogic.validateBlur()).toBeTruthy();
  });

  it(' should validate unit blur', () => {
    const wbsRow = new EditingWbsRow(new WbsItem());
    wbsRow.wbs.id = '2';
    wbsRow.unitLogic.setInitialValue('1');

    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.id = '1';
    component.wbsRow.unitLogic.setInitialValue('1       ');

    component.parentWbsRows = [component.wbsRow, wbsRow];
    component.wbsRow.unitLogic.validateBlur();

    component.wbsRow.unitLogic.setInitialValue('11');
    expect(component.wbsRow.unitLogic.validateBlur()).toBeTruthy();
  });

  it(' should validate keyQuantityType blur', () => {
    const wbsRow = new EditingWbsRow(new WbsItem());
    wbsRow.wbs = new WbsItem();
    wbsRow.wbs.id = '2';
    wbsRow.keyQuantityTypeLogic.setInitialValue('1');

    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.id = '1';
    component.wbsRow.keyQuantityTypeLogic.setInitialValue('1       ');

    component.parentWbsRows = [component.wbsRow, wbsRow];
    component.wbsRow.keyQuantityTypeLogic.validateBlur();

    component.wbsRow.keyQuantityTypeLogic.setInitialValue('11');
    expect(component.wbsRow.keyQuantityTypeLogic.validateBlur()).toBeTruthy();
  });

  it('should show delete confirmation model for system level wbs', () => {
    component.moreClicked(MoreKeys.Duplicate);
    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.id = '1';

    component.wbsTypeClient = WbsTypeClients.system;

    // const elem1 = document.getElementById('wbsItemsDeleteConfirmModal') as HTMLElement;
    // expect(elem1).toBeFalsy;
    const service = TestBed.inject(CostLibraryService);
    const checkWbsIsInUse = spyOn(service, 'checkWbsIsInUse').withArgs([component.wbsRow].map(wbs => wbs.wbs.id));
    spyOn(component.wbsItemsCantDeleteModal, 'show');
    checkWbsIsInUse.and.returnValue(of(true) as any);

    component.moreClicked(MoreKeys.Delete);
    expect(component.wbsItemsCantDeleteModal.show).toHaveBeenCalled();

    checkWbsIsInUse.and.returnValue(of(false) as any);
    spyOn(component.wbsItemsDeleteConfirmModal, 'show');

    component.moreClicked(MoreKeys.Delete);
    expect(component.wbsItemsDeleteConfirmModal.show).toHaveBeenCalled();

    component.wbsRow = new EditingWbsRow(new WbsItem());
    component.wbsRow.nameLogic.setInitialValue('wbs1');
    component.parentWbsRows = new Array();
    component.parentWbsRows.push(component.wbsRow);
    const wbsRow = new EditingWbsRow(new WbsItem());
    wbsRow.wbs = null;
    //wbs.wbs.code='001';
    component.parentWbsRows.push(wbsRow);
    component.allWbsRows = component.parentWbsRows;
    component.wbsRow.isNewWbsRow = true;
    const spy = spyOn(component, 'deleteWbs');
    component.moreClicked(MoreKeys.Delete);
    expect(spy).toHaveBeenCalled();
  });

  it('should show delete confirmation model for estimate level wbs', () => {
    estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate, 10);
    component.wbsRow = new EditingWbsRow(new WbsItem());
    component.wbsRow.nameLogic.setInitialValue('wbs1');
    component.wbsRow.estimate = estimate;
    component.estimateDataAccess = new EstimateDataAccess(new MEPEstimateDto(), estimate, undefined, undefined, undefined);

    const wbsItems = component.wbsRow.estimate.wbsItems.getAll();
    if ( ! wbsItems.length)
      wbsItems.push(new EstimateWbsItem(estimate, "1"));
    
    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.id = wbsItems[0].id;
    component.wbsRow.wbs.wbsType = new WbsType();

    component.wbsTypeClient = WbsTypeClients.estimate;

    const spy = spyOn(component, 'showEstimateWbsItemsDeleteConfirmModal');
    component.moreClicked(MoreKeys.Delete);
    expect(spy).toHaveBeenCalled();

    // Else part
    // component.wbsRow.estimate = undefined;
    // //component.wbsRow.wbs.wbsType = undefined;
    // component.wbsRow.wbs.id = '2';
    // component.wbsTypeClient = WbsTypeClients.estimate;
    // component.moreClicked(MoreKeys.Delete);
    // expect(component.deleteWbsId).not.toBe('2');
  });

  it('check for duplication', () => {
    component.parentWbsRows = [component.wbsRow];
    component.wbsRow.wbs = new WbsItem();

    component.wbsRow.wbs.id = '1';

    component.hasDuplication();
    expect(component.hasDuplication).toBeTruthy();
    component.setErrorId();
  });

  it('set error ID for duplication', () => {
    component.parentWbsRows = [component.wbsRow];
    component.wbsRow.wbs = new WbsItem();

    component.wbsRow.wbs.id = '1';

    component.hasDuplication();
    expect(component.hasDuplication).toBeTruthy();
    component.setErrorId();
  });

  it('should cancel WBS modal when there is error', () => {
    component.parentWbsRows = [component.wbsRow];
    component.wbsRow.wbs = new WbsItem();

    component.wbsRow.wbs.id = '1';
    const spy = spyOn(component.wbsRow, 'setFocusOnErrorElement');
    // component.wbs.wbsHasError;
    component.wbsRow.setFocusOnErrorElement();
    fixture.detectChanges();
    component.wbsItemsDeleteConfirmCancel();

    // component.wbs.wbsHasError;
    component.wbsRow.setFocusOnErrorElement();
    fixture.detectChanges();
    component.wbsCantDeleteConfirmOk();
    expect(spy).toHaveBeenCalled();
  });

  it('Should save or update wbs', () => {
    const wbs = new EditingWbsRow(new WbsItem());
    wbs.isNewWbsRow = true;
    wbs.wbs.wbsType = new WbsType();
    wbs.codeLogic.setInitialValue('111');
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    const spy1 = spyOn(wbsLoadSaveStub, 'createWbsItem');

    component.saveOrUpdate(wbs);
    expect(spy1).toHaveBeenCalled();

    wbs.wbs.id = '5';
    wbs.codeLogic.setInitialValue('100');
    wbs.codeLogic.dirty = true;
    wbs.nameLogic.setInitialValue('new name');
    wbs.nameLogic.dirty = true;
    wbs.isNewWbsRow = false;
    const spy = spyOn(wbsLoadSaveStub, 'updateWbsItem');

    component.saveOrUpdate(wbs);
    expect(spy).toHaveBeenCalled();

    wbs.codeLogic.dirty = false;
    wbs.nameLogic.dirty = false;
    component.saveOrUpdate(wbs);
    expect(spy).toHaveBeenCalled();
  });

  it('should be able to get background color', () => {
    expect(component.getBackgroundColor(1)).toMatch('E0E0E0');
    expect(component.getBackgroundColor(2)).toMatch('E5E5E5');
    expect(component.getBackgroundColor(3)).toMatch('E8E8E8');
    expect(component.getBackgroundColor(4)).toMatch('F0F0F0');
    expect(component.getBackgroundColor(5)).toMatch('F5F5F5');
    expect(component.getBackgroundColor(6)).toMatch('F8F8F8');
    expect(component.getBackgroundColor(7)).toMatch('FFFFFF');
  });

  it('Should focus out row', () => {
    component.wbsRow.isRowSelected = false;
    component.wbsRowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    component.wbsRow = new EditingWbsRow(new WbsItem());
    component.wbsRowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.nameLogic.value = '';
    component.wbsRow.nameLogic.errorCode = 'fieldIsRequired';
    component.wbsRowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    component.wbsRow.isRowSelected = true;
    component.wbsRow.nameLogic.setInitialValue('wbs1');
    component.wbsRow.codeInput = new TextInputComponent(null);
    component.wbsRow.codeInput.input = new ElementRef(null);

    component.parentWbsRows = new Array();
    component.parentWbsRows.push(component.wbsRow);
    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.id = '1';
    component.wbsRow.dirty = true;
    component.wbsRow.lastFocusElement = ({ relatedTarget: new EventTarget() } as FocusEvent).relatedTarget as HTMLElement;
    component.wbsRowItem = {
      nativeElement: {
        style: { width: '', minWidth: '' },
        contains: () => {
          return null;
        }
      }
    } as ElementRef;

    component.wbsRowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    component.wbsRow = new EditingWbsRow(new WbsItem());
    component.wbsRow.isRowSelected = true;
    component.wbsRow.nameLogic.setInitialValue('wbs1');
    component.wbsRow.codeInput = new TextInputComponent(null);
    component.wbsRow.codeInput.input = new ElementRef(null);

    component.parentWbsRows = new Array();
    component.parentWbsRows.push(component.wbsRow);
    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.id = '1';
    component.wbsRow.dirty = true;
    component.wbsRow.lastFocusElement = ({ relatedTarget: new EventTarget() } as FocusEvent).relatedTarget as HTMLElement;
    component.wbsRowItem = {
      nativeElement: {
        style: { width: '', minWidth: '' },
        contains: () => {
          return null;
        }
      }
    } as ElementRef;

    component.wbsRowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);
    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.id = null;
    component.wbsRowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    fixture.detectChanges();

    expect(component.wbsRow.nameLogic.errorCode).toBe('');
  });

  it('Should delete wbs', () => {
    component.wbsRow = new EditingWbsRow(new WbsItem());

    component.wbsRow.nameLogic.setInitialValue('wbs1');
    component.parentWbsRows = new Array();
    component.parentWbsRows.push(component.wbsRow);
    const wbs = new EditingWbsRow(new WbsItem());
    wbs.wbs.id = '001';
    component.parentWbsRows.push(wbs);
    component.allWbsRows = component.parentWbsRows;
    component.deleteWbs();

    component.wbsRow.wbs = wbs.wbs;

    const spy = spyOn(component, 'deleteWbsFromCollection');
    component.deleteWbs();

    expect(spy).toHaveBeenCalled();
  });

  it('should be able to get levels for deletion', () => {
    const wbs = new EditingWbsRow(new WbsItem());
    wbs.wbs.name = 'wbs1';
    wbs.wbs.id = '01';
    wbs.wbs.code = '001';
    const levels = new EditingWbsRow(new WbsItem());
    levels.children.push(wbs);
    component.deleteLevels = [...levels.children];

    component.getLevelsForDeletion(levels);
    expect(component.deleteLevels).toBeDefined();
  });
  it('On wbsHierarchy Name Focus', () => {
    component.wbsRow = new EditingWbsRow(new WbsItem());
    component.wbsRow.nameLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbsRow.nameLogic.errorCode = 'fieldMustBeFewerChars';
    component.wbsHierarchyNameFocus({} as FocusEvent);

    component.wbsRow = new EditingWbsRow(new WbsItem());
    component.wbsRow.nameLogic.errorCode = '';
    component.wbsRow.codeLogic.errorCode = '';
    component.wbsHierarchyNameFocus({} as FocusEvent);

    component.allWbsRows = [component.wbsRow, component.wbsRow];
    component.wbsRow = new EditingWbsRow(new WbsItem());
    component.wbsRow.codeInput = new TextInputComponent(null);
    component.wbsRow.codeLogic.setInitialValue('new');
    component.wbsRow.codeInput.input = { nativeElement: document.createElement('input') as HTMLElement } as ElementRef;
    component.wbsRow.nameLogic.setInitialValue('name');
    component.wbsHierarchyNameFocus({} as FocusEvent);

    component.wbsRow.isRowSelected = true;
    component.wbsHierarchyNameFocus({} as FocusEvent);
    expect(component.wbsRow.codeInput.input.nativeElement.focus).toBeTruthy();
  });

  it('should cancel the wbs items delete', () => {
    component.wbsRow = new EditingWbsRow(new WbsItem());
    component.wbsRow.codeLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbsRow.codeLogic.errorCode = 'fieldMustBeFewerChars';
    const spy = spyOn(component.wbsRow, 'setFocusOnErrorElement');

    component.wbsItemsDeleteConfirmCancel();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('should confirm wbs item delete', () => {
    component.wbsRow = new EditingWbsRow(new WbsItem());
    component.wbsRow.wbs.id = '1';

    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    const deleteWbsItemSpy = spyOn(wbsLoadSaveStub, 'deleteWbsItem');
    const deleteWbsFromCollectionSpy = spyOn(component, 'deleteWbsFromCollection');
    component.wbsItemsDeleteConfirmOk();

    expect(deleteWbsItemSpy).toHaveBeenCalled();
    expect(deleteWbsFromCollectionSpy).toHaveBeenCalled();
  });

  it('should focus wbs Item', () => {
    component.wbsRowFocus({ currentTarget: new EventTarget() } as FocusEvent, false);
    fixture.detectChanges();

    component.wbsRow = new EditingWbsRow(new WbsItem());
    component.wbsRow.codeLogic.setInitialValue('new');
    component.wbsRow.nameLogic.setInitialValue('name');
    //component.wbsRowPageX = 1;
    //component.wbsRowPageY = 1;

    component.wbsRowFocus({ currentTarget: new EventTarget() } as FocusEvent, true);
    fixture.detectChanges();

    //expect(component.wbsRowPageX).toBe(1);

    component.wbsRow.codeLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbsRow.codeLogic.errorCode = 'fieldMustBeFewerChars';
    component.wbsRow.nameLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbsRow.nameLogic.errorCode = 'fieldMustBeFewerChars';
    component.allWbsRows = new Array<EditingWbsRow>();
    component.allWbsRows.push(component.wbsRow);
    component.wbsRowFocus({ currentTarget: new EventTarget() } as FocusEvent, false);
    fixture.detectChanges();

    component.wbsRow = new EditingWbsRow(new WbsItem());
    component.wbsRow.codeLogic.setInitialValue('new');
    component.wbsRow.nameLogic.setInitialValue('name');
    //component.wbsRowPageX = 1;
    //component.wbsRowPageY = 1;
    component.wbsRow.isCreateSaving = true;

    component.wbsRowFocus({ currentTarget: new EventTarget() } as FocusEvent, true);
    fixture.detectChanges();
  });

  // it('on WbsRow MouseDown', () => {
  //   component.onWbsRowMouseDown({ pageX: 1, pageY: 2 } as MouseEvent);
  //   fixture.detectChanges();

  //   expect(component.wbsRowPageX).toBe(1);
  //   expect(component.wbsRowPageY).toBe(2);
  // });

  it('On wbsHierarchy Name Click', () => {
    component.wbsHierarchyNameClick({} as Event);
    fixture.detectChanges();

    expect(component.wbsHierarchyNameFocusByClick).toBeTruthy();
  });

  it('should check whether the children has error', () => {
    const wbs = new EditingWbsRow(new WbsItem());
    wbs.wbs.name = 'wbs1';
    wbs.wbs.code = '001';
    wbs.codeLogic.errorCode = "error";

    const levels = new EditingWbsRow(new WbsItem());
    levels.children.push(wbs);
    component.deleteLevels = [...levels.children];
    expect(component.childrenHasError(levels)).toBeTruthy();

    wbs.codeLogic.errorCode = "";
    expect(component.childrenHasError(levels)).toBeFalsy();
  });

  it('On wbs cant delete', () => {
    component.wbsRow = new EditingWbsRow(new WbsItem());
    component.wbsRow.codeLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbsRow.codeLogic.errorCode = 'fieldMustBeFewerChars';
    const spy = spyOn(component.wbsRow, 'setFocusOnErrorElement');

    component.wbsCantDeleteConfirmOk();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('Should validate Name blur 2', () => {
    component.wbsRow.nameLogic.value = 'new';
    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.id = '1';
    component.parentWbsRows = new Array();
    component.parentWbsRows.push(component.wbsRow);
    expect(component.wbsRow.nameLogic.validateBlur()).toBeTruthy();
  });

  it('Should show confirmModal when showEstimateWbsItemsDeleteConfirmModal is called with true ', () => {
    component.wbsTypeClient = WbsTypeClients.estimate;
    const spy = spyOn(component.confirmModal, 'show');
    component.showEstimateWbsItemsDeleteConfirmModal(true);
    expect(spy).toHaveBeenCalled();
  });

  it('Should show confirmModal when showEstimateWbsItemsDeleteConfirmModal is called with false ', () => {
    component.wbsTypeClient = WbsTypeClients.estimate;
    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.name = 'test';
    const spy = spyOn(component.confirmModal, 'show');
    component.showEstimateWbsItemsDeleteConfirmModal(false);
    expect(spy).toHaveBeenCalled();
  });

  it('Should call wbs service delete once user confirm to delete in popup', () => {
    estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate, 10);
    component.wbsRow = new EditingWbsRow(new WbsItem());
    component.wbsRow.nameLogic.setInitialValue('wbs1');
    component.wbsRow.estimate = estimate;
    const wbsItems = component.wbsRow.estimate.wbsItems.getAll();
    if ( ! wbsItems.length)
      wbsItems.push(new EstimateWbsItem(estimate, "1"));

    //component.mepEstimate = new MEPEstimateDto();

    component.wbsRow.wbs = new WbsItem();
    component.wbsRow.wbs.wbsType = new WbsType();
    component.wbsRow.editingWbsRowParent = null;

    component.wbsTypeClient = WbsTypeClients.estimate;
    component.deleteWbsItemId = wbsItems[0].id;

    const wbs = new EditingWbsRow(new WbsItem());
    wbs.nameLogic.setInitialValue('wbs1');
    wbs.estimate = estimate;
    component.parentWbsRows = new Array();
    component.parentWbsRows.push(wbs);

    component.allWbsRows =[];
    component.allWbsRows.push(wbs);
    const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
    spyOn(wbsLoadSaveStub, 'deleteWbsItem').and.returnValue(of(true) as any);

    component.confirmDeleteOk();
    const spy = spyOn(component, 'wbsItemDelete');
    component.wbsTypeClient = WbsTypeClients.system;
    component.confirmDeleteOk();
    expect(spy).toHaveBeenCalled();

    // For confirm delete cancel
    component.confirmDeleteCancel();
  });

  it('Else part for Wbs item was deleted', () => {
    estimate = new Estimate('@test1', 'test estimate 1');
    const spy = spyOn(component, 'showSnackbar');
    component.wbsItemWasUpdated(estimate, undefined);
    expect(spy).not.toHaveBeenCalled();
  });

  it('on focusing text input with error',()=>{
    const event = new TextInputComponent(null);
    event.textInput = new TextInputLogic();
    component.onFocus(event);

    event.textInput.errorCode = "fieldMustBeFewerChars";
    component.wbsRowItem = undefined;

    component.wbsRowItem = { nativeElement: jasmine.createSpyObj('nativeElement', ['scrollIntoView']) } as ElementRef;
    component.onFocus(event);
    expect(component.wbsRowItem.nativeElement.scrollIntoView).toBeDefined();
  });

  it ("should wbsItemWasDeleted", () => {
    estimate = new Estimate('@test1', 'test estimate 1');
    const wbsHierarchy = new WbsHierarchyEstimate(estimate, "123", 'hier', "hier", [new WbsTypeEstimate(estimate, "345", "abc", "abc"), new WbsTypeEstimate(estimate, "456", "def", "def")]);
    estimate.wbsHierarchies.add(wbsHierarchy);
    estimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
    estimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);

    const wbsItem = new EstimateWbsItem(estimate, "567", "wbsitem", "wbsitem", wbsHierarchy.wbsTypes.last());
    estimate.wbsItems.add(wbsItem);
    expect(estimate.wbsItems.length).toBe(1);

    const estimateItem = new EstimateItem(estimate, "890");
    estimate.estimateItems.add(estimateItem);
    estimateItem.assignWbsItemByWbsTypeCode(wbsItem.wbsType.code, wbsItem);

    // invalid data
    component.deletedWbItemFromEstimate(undefined, "123");
    expect(estimate.wbsItems.length).toBe(1);
    component.deletedWbItemFromEstimate(estimate, "12345678");
    expect(estimate.wbsItems.length).toBe(1);

    component.estimateDataAccess = new EstimateDataAccess(new MEPEstimateDto(), estimate, undefined, undefined, undefined);

    component.deletedWbItemFromEstimate(estimate, "567");
    expect(estimate.wbsItems.length).toBe(0);
  });

  it ("should wbsItemWasUpdated", () => {
    estimate = new Estimate('@test1', 'test estimate 1');
    const wbsHierarchy = new WbsHierarchyEstimate(estimate, "123", 'hier', "hier", [new WbsTypeEstimate(estimate, "345", "abc", "abc"), new WbsTypeEstimate(estimate, "456", "def", "def")]);
    estimate.wbsHierarchies.add(wbsHierarchy);
    estimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
    estimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);

    const wbsItem = new EstimateWbsItem(estimate, "567", "wbsitem", "wbsitem", wbsHierarchy.wbsTypes.last());
    estimate.wbsItems.add(wbsItem);

    const wbsType = new WbsType();
    wbsType.id = "456";
    wbsType.code = "def";
    wbsType.name = "def";
    const wbs = new WbsItem()
    wbs.id = "567";
    wbs.code = "hello";
    wbs.name = "Hello";
    wbs.wbsType = wbsType;

    // invalid data
    component.wbsItemWasUpdated(undefined, wbs);
    expect(wbsItem.name).toBe("wbsitem");
    
    component.wbsItemWasUpdated(estimate, wbs);
    expect(wbsItem.name).toBe("Hello");
    
  });

  it ("should wbsItemWasAdded", () => {
      estimate = new Estimate('@test1', 'test estimate 1');
      const wbsHierarchy = new WbsHierarchyEstimate(estimate, "123", 'hier', "hier", [new WbsTypeEstimate(estimate, "345", "abc", "abc"), new WbsTypeEstimate(estimate, "456", "def", "def")]);
      estimate.wbsHierarchies.add(wbsHierarchy);
      estimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
      estimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);
      expect(estimate.wbsItems.length).toBe(0);

      const wbs = new WbsItem();

      // invalid item
      component.wbsItemWasAdded(undefined, wbs);
      expect(estimate.wbsItems.length).toBe(0);

      component.wbsItemWasAdded(estimate, wbs);
      expect(estimate.wbsItems.length).toBe(0);

      wbs.code = "hello"
      wbs.name = "Hello"    
      wbs.wbsType = new WbsType();
      wbs.wbsType.id = "456";
      wbs.wbsType.code = "wbstype";
      wbs.wbsType.name = "wbstype";

      component.wbsItemWasAdded(estimate, wbs);
      expect(estimate.wbsItems.length).toBe(1);

    });


    it('onUnitSelected', () => {

      component.wbsRow = new EditingWbsRow(new WbsItem());
      component.wbsRow.wbs.wbsType = new WbsType();

      const u1 = new UnitDto();
      u1.name = 'sqft';
      u1.code =  'sqft';
      const u2 = new UnitDto();
      u1.name = 'm2';
      u2.code =  'm2';
  
      const selection = new SuggestionSelection();
      const v = new UnitDto();
      v.name = 'sqft';
      v.code =  'sqft';
  
      selection.suggestion = new UnitSearchType(v, undefined);
      component.onUnitSelected(selection);
  
      selection.suggestion = new UnitSearchType(v, v.code);
      component.unitSearchProvider.setItems([u1, u2]);
      component.onUnitSelected(selection);
      expect(component.wbsRow.unitLogic.hasError).toBeFalsy();
  
      component.wbsRow.unitLogic.value = 'sqft';
      component.onUnitSelected(selection);
      expect(component.wbsRow.unitLogic.value).toBe('sqft');
    });
  
    it('onUnitEntered', () => {

      component.wbsRow = new EditingWbsRow(new WbsItem());
      component.wbsRow.wbs.wbsType = new WbsType();

      const u1 = new UnitDto();
      u1.code =  'sqft';
      const u2 = new UnitDto();
      u2.code =  'm2';
      component.unitSearchProvider.setItems([u1, u2]);
      component.wbsRow.unitLogic.value = '';
      component.onUnitEntered();
      expect(component.wbsRow.unitLogic.hasError).toBeFalsy();

      component.wbsRow.unitLogic.value = 'cm';
      component.onUnitEntered();
      expect(component.wbsRow.unitLogic.hasError).toBeTruthy();
  
      component.wbsRow.unitLogic.value = 'sqft';
      component.onUnitEntered();
      expect(component.wbsRow.unitLogic.hasError).toBeFalsy();
  
      component.wbsRow.unitLogic.value = 'aaa';
      component.onUnitEntered();
      expect(component.wbsRow.unitLogic.hasError).toBeTruthy();

      component.wbsRow.wbs.unit = "sqft";
      component.wbsRow.unitLogic.value = '';
      component.onUnitEntered();
      expect(component.wbsRow.unitLogic.hasError).toBeFalsy();

    });

    it("onKeyQuantityTypeSelected", () => {
      component.wbsRow = new EditingWbsRow(new WbsItem());
      component.wbsRow.wbs.wbsType = new WbsType();

      const kqt1 = new KeyQuantityType();
      kqt1.id =  "1";
      kqt1.name =  "kqt1";
      const kqt2 = new KeyQuantityType();
      kqt1.name =  "kqt2";
  
      const selection = new SuggestionSelection();
      const v = new KeyQuantityType();
      v.name = "kqt1";
  
      selection.suggestion = new NameSearchType(v);
      component.onKeyQuantityTypeSelected(selection);
  
      selection.suggestion = new NameSearchType(v);
      component.keyQuantityTypeSearchProvider.setItems([kqt1, kqt2]);
      component.onKeyQuantityTypeSelected(selection);
      expect(component.wbsRow.keyQuantityTypeLogic.hasError).toBeFalsy();
  
      component.wbsRow.keyQuantityTypeLogic.value = "kqt1";
      component.onKeyQuantityTypeSelected(selection);
      expect(component.wbsRow.keyQuantityTypeLogic.value).toBe("kqt1");
    });


    it("onKeyQuantityTypeEntered", () => {

      component.wbsRow = new EditingWbsRow(new WbsItem());
      component.wbsRow.wbs.wbsType = new WbsType();

      const kqt1 = new KeyQuantityType();
      kqt1.name =  "kqt1";
      const kqt2 = new KeyQuantityType();
      kqt2.name =  "kqt2";
      
      component.keyQuantityTypeSearchProvider.setItems([kqt1, kqt2]);

      component.wbsRow.keyQuantityTypeLogic.errorCode = "";
      component.wbsRow.keyQuantityTypeLogic.value = "";
      component.onKeyQuantityTypeEntered();
      expect(component.wbsRow.keyQuantityTypeLogic.hasError).toBeFalsy();

      component.wbsRow.keyQuantityTypeLogic.errorCode = "";
      component.wbsRow.keyQuantityTypeLogic.value = "kqt2";
      component.onKeyQuantityTypeEntered();
      expect(component.wbsRow.keyQuantityTypeLogic.hasError).toBeFalsy();

      component.wbsRow.keyQuantityTypeLogic.errorCode = "";
      component.wbsRow.keyQuantityTypeLogic.value = "kqt1";
      component.onKeyQuantityTypeEntered();
      expect(component.wbsRow.keyQuantityTypeLogic.hasError).toBeFalsy();
  
      component.wbsRow.keyQuantityTypeLogic.errorCode = "";
      component.wbsRow.keyQuantityTypeLogic.value = "aaa";
      component.onKeyQuantityTypeEntered();
      expect(component.wbsRow.keyQuantityTypeLogic.hasError).toBeTruthy();

      component.wbsRow.wbs.keyQuantityType = "abc";
      component.wbsRow.keyQuantityTypeLogic.errorCode = "";
      component.wbsRow.keyQuantityTypeLogic.value = "";
      component.onKeyQuantityTypeEntered();
      expect(component.wbsRow.keyQuantityTypeLogic.hasError).toBeFalsy();
    });

    it("nameCssColClass", () => {
    
      component.showUnit = true;
      component.showKeyQuantityType = true;
      expect(component.nameCssColClass).toBe("col-4");
  
      component.showKeyQuantityType = false;
      expect(component.nameCssColClass).toBe("col-6");
  
      component.showUnit = false;
      expect(component.nameCssColClass).toBe("col-7");
    });    

    it("nameEditComplete and codeEditComplete", () => {
      // set up data
      component.wbsRow.wbs = new WbsItem();
      component.wbsRow.wbs.wbsType = new WbsType();
      component.keyQuantityTypeSearchProvider
      component.nameEditComplete(false);
      component.codeEditComplete(false);

      component.nameEditComplete(true);
      component.codeEditComplete(true);

    });   
    it('should disable level buttons', () => {
      component.parentWbsRows = [component.wbsRow];
      component.wbsRow.wbs = new WbsItem();
  
      component.wbsRow.codeLogic.errorCode = 'wbsItemCodeAlreadyExists';
      component.allWbsRows = component.parentWbsRows;
      component.setErrorId();
      expect(component.isCodeOrDescriptionHasError).toBe(true);
    }); 

});
