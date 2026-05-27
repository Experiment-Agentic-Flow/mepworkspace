import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';
import { WbsItemRowComponent } from './wbs-item-row.component';
import { WbsItemsContainerComponent } from '../wbs-items-container/wbs-items-container.component';
import { WbsSettingsComponent } from '../wbs-settings/wbs-settings.component';
import { WbsSettingsLevelComponent } from '../wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { WbsComponent } from '../../containers/wbs/wbs.component';
import { ElementRef, provideZoneChangeDetection } from '@angular/core';
import { EditingWbsRow } from '../../editing-wbs-row';
import { WbsItem, WbsType, WbsHierarchy } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { TextInputComponent, MoreKeys, KeyboardEventKey, TextInputLogic, MoreMenuComponent, TextInputErrorComponent, BsSimpleModalComponent, BsConfirmModalComponent, PrimaryButtonComponent, SuggestionSelection, UnitSearchType, NameSearchType } from '@hcworkspace/ecui/ui-common';
import { MockComponent } from 'ng-mocks';
import { UnitDto } from "@hcworkspace/ecui/shared/units/data-access";
import { UnitRepository } from "@hcworkspace/ecui/shared/units/data-access";
import { KeyQuantityType } from "@hcworkspace/ecui/shared/keyquantitytypes/data-access";
import { WbsLoadSaveService, WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

describe('WbsItemsRowComponent', () => {
  let wbsHierarchy: WbsHierarchy;
  let wbsItem: WbsItem;
  let component: WbsItemRowComponent;
  let fixture: ComponentFixture<WbsItemRowComponent>;

  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of([]);
    }
  };
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        PrimaryButtonComponent,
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
        StoreModule.forRoot({}),
        WbsComponent,
        WbsItemsContainerComponent,
        WbsItemRowComponent,
        WbsSettingsComponent,
        WbsSettingsLevelComponent, MockComponent(MoreMenuComponent), TextInputComponent, TextInputErrorComponent, BsSimpleModalComponent, BsConfirmModalComponent
      ],
      providers: [
        { provide: Store },
        WbsLoadSaveServiceStub.provide(),
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsItemRowComponent);
    component = fixture.componentInstance;

    wbsHierarchy = WbsHierarchy.createSimpleHierarchy("test", 1);

    component.wbsTypes = wbsHierarchy.wbsTypes;

    wbsItem = wbsHierarchy.wbsTypes[0].wbsItems[0];

    let wbsRow = new EditingWbsRow(wbsItem);

    component.setWbsItemRow = null;
    component.setWbsItemRow = wbsRow;

    fixture.detectChanges();
  });


  describe('component creation', () => {

    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {

    it('should call ngOnInit', () => {
      component.wbsRow = undefined;
      component.setTextCode = new TextInputComponent(null);
      component.setTextName = new TextInputComponent(null);
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const wbs = wbsHierarchy.wbsTypes[0].wbsItems[0];
      wbs.name = 'wbs1';
      wbs.id = '01';
      wbs.code = '001';

      component.setTextCode = new TextInputComponent(null);
      component.setTextName = new TextInputComponent(null);

      component.wbsRow = new EditingWbsRow(wbs);
      component.wbsRow.wbs = wbsHierarchy.wbsTypes[0].wbsItems[0];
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

      jest.spyOn(wbsLoadSaveStub, 'wbsItemCreated$', 'get').mockReturnValue(of(wbs) as any);
      const spy = jest.spyOn(component, 'wbsItemCreateSucceeded');

      wbs.id = '01';
      wbs.lastModified = new Date();
      wbs.lastModifiedBy = 'user 1';

      jest.spyOn(wbsLoadSaveStub, 'wbsItemUpdated$', 'get').mockReturnValue(of({wbsItem: wbs, patch: new JsonPatch()}) as any);

      component.wbsRow.codeInput = new TextInputComponent(null);
      component.wbsRow.codeInput.input = { nativeElement: document.createElement('input') as HTMLElement } as ElementRef;

      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
      expect(component.wbsRow.codeInput.input.nativeElement.focus).toBeTruthy();
    });

    it('should wbsItemCreated$', () => {
      wbsItem.id = "1";
      let wbsRow = new EditingWbsRow(wbsItem);
      const spy = jest.spyOn(component, 'wbsItemCreateSucceeded');
      component.wbsRow = wbsRow;
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveStub, 'wbsItemCreated$', 'get').mockReturnValue(of(wbsRow.wbs) as any);
      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
    });

    it('should wbsItemCreateFailed$', () => {
      wbsItem.id = "1";
      let wbsRow = new EditingWbsRow(wbsItem);
      const spy = jest.spyOn(component.wbsLoadSave, 'clearCreateWbsItemFailed');
      component.wbsRow = wbsRow;
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const failure: {wbsItem: WbsItem, error: { error: { status: number}}} = { wbsItem: wbsRow.wbs, error: { error: { status: 404}} }
      jest.spyOn(wbsLoadSaveStub, 'wbsItemCreateFailed$', 'get').mockReturnValue(of(failure) as any);
      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
    });

    it('should wbsItemUpdated$', () => {
      wbsItem.id = "1";
      let wbsRow = new EditingWbsRow(wbsItem);
      const spy = jest.spyOn(component, 'wbsItemUpdateSucceeded');
      component.wbsRow = wbsRow;
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveStub, 'wbsItemUpdated$', 'get').mockReturnValue(of({wbsItem: wbsItem, patch: new JsonPatch()}) as any);
      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
    });

    it('should wbsItemUpdateFailed$', () => {
      wbsItem.id = "1";
      let wbsRow = new EditingWbsRow(wbsItem);
      const spy = jest.spyOn(component.wbsLoadSave, 'clearUpdateWbsItemFailed');
      component.wbsRow = wbsRow;
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const failure: {id: string, error: { error: { status: number}}} = { id: wbsRow.wbs.id, error: { error: { status: 404}} }
      jest.spyOn(wbsLoadSaveStub, 'wbsItemUpdateFailed$', 'get').mockReturnValue(of(failure) as any);
      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
    });

    it('should wbsItemDeleteFailed$', () => {
      wbsItem.id = "1";
      let wbsRow = new EditingWbsRow(wbsItem);
      const spy = jest.spyOn(component.wbsLoadSave, 'clearDeleteWbsItemFailed');
      component.wbsRow = wbsRow;
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const failure: {id: string, error: { error: { status: number}}} = { id: wbsRow.wbs.id, error: { error: { status: 404}} }
      jest.spyOn(wbsLoadSaveStub, 'wbsItemDeleteFailed$', 'get').mockReturnValue(of(failure) as any);
      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
    });

    it('should wbsItemDeleted$', () => {
      let wbsType = wbsItem.wbsType;

      let wbsRow = new EditingWbsRow(wbsItem);
      const spy = jest.spyOn(component.wbsLoadSave, 'clearDeletedWbsItem');
      component.wbsRow = wbsRow;
      component.deleteWbsItemId = wbsRow.wbs.id;
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveStub, 'wbsItemDeleted$', 'get').mockReturnValue(of({wbsItemId: wbsItem.id, wwbsTypeId: wbsType.id}) as any);
      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('wbsItemCreateSucceeded', () => {

    it('should wbsItemCreateSucceeded', () => {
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
  });

  describe('validateCodeKey', () => {

    it('should validate code key', () => {
      component.wbsRow.codeLogic.value = 'abcdefghijklmnopqrstuvwxyzabcde';
      component.wbsRow.nameLogic.value = 'name';
      component.wbsRow.nameLogic.errorCode = "wbsItemNameAlreadyExists";
      component.validateCodeKey();

      component.wbsRow.nameLogic.errorCode = "wbsItemNameAlreadyExists";
      expect(component.wbsRow.codeLogic.errorCode).toBeTruthy();
      component.setErrorId();
    });
  });

  describe('validateNameKey', () => {

    it('should validate name key', () => {
      component.wbsRow.nameLogic.value =
        'abcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmno';
      component.validateNameKey();
      expect(component.wbsRow.nameLogic.errorCode).toBeTruthy();
      component.setErrorId();
    });
  });

  describe('validateCodeBlur', () => {

    it(' should validate code blur', () => {
      const wbsRow = new EditingWbsRow(wbsItem);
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
  });

  describe('validateNameBlur', () => {

    it(' should validate name blur', () => {
      const wbsRow = new EditingWbsRow(wbsItem);
      wbsRow.wbs.id = '2';
      wbsRow.nameLogic.setInitialValue('1');

      component.wbsRow.wbs = new WbsItem();
      component.wbsRow.wbs.id = '1';
      component.wbsRow.nameLogic.setInitialValue('1       ');

      component.parentWbsRows = [component.wbsRow, wbsRow];
      expect(component.wbsRow.nameLogic.validateBlur()).toBeFalsy();
      expect(component.isDisabledCodeName()).toBe(false);
    });

    it('Should validate Name blur 2', () => {
      component.wbsRow.nameLogic.value = 'new';
      component.wbsRow.wbs = new WbsItem();
      component.wbsRow.wbs.id = '1';
      component.parentWbsRows = new Array();
      component.parentWbsRows.push(component.wbsRow);
      expect(component.wbsRow.nameLogic.validateBlur()).toBeTruthy();
    });
  });

  describe('onKeyupExpandOrCollapse', () => {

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

      component.wbsRow.editingWbsRowParent = new EditingWbsRow(wbsItem);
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
  });

  describe('onKeyPressWbsRowControl', () => {

    it('should validate onKeyPress Wbs Control', () => {
      component.onKeyPressWbsRowControl({
        key: KeyboardEventKey.ArrowUp,
        preventDefault: () => {},
        stopPropagation: () => {}
      } as KeyboardEvent);

      let event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      const spy = jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.onKeyPressWbsRowControl(event);

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('checkCodeAndDescriptionEmpty', () => {

    it('it should validate code and description empty', () => {
      component.wbsRow.codeLogic.value = '';
      component.wbsRow.nameLogic.value = '';
      component.wbsRow.wbs = wbsItem;
      component.wbsRow.wbs.id = "notblank"
      component.checkCodeAndDescriptionEmpty();
      expect(component.wbsRow.nameLogic.errorCode).toBeTruthy();
      component.wbsRow.nameLogic.errorCode = 'eitherWbsItemCodeOrItemNameIsRequried';
    });
  });

  describe('onTabAddChildLevel', () => {

    it('on tab add child event', () => { // COVERAGE_ONLY
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy("test", 2);
      const wbsItem = wbsHierarchy.wbsTypes[0].wbsItems[0];
      component.wbsTypes = wbsHierarchy.wbsTypes;

      component.wbsRow.isNewWbsRow = true;

      component.onTabAddChildLevel({ key: KeyboardEventKey.Space } as KeyboardEvent);
      component.addChildLevels();
      expect(component.addChildLevels).toBeTruthy();
      fixture.detectChanges();

      component.onTabAddChildLevel({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      component.addChildLevels();
      expect(component.addChildLevels).toBeTruthy();
      fixture.detectChanges();

      component.wbsRow.wbs = wbsItem;
      component.wbsRow.wbs.id = '1';
      component.wbsRow.levelNumber = 0;
      component.wbsRow.codeLogic.setInitialValue('001');
      const wbs = new EditingWbsRow(wbsItem);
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
  });

  describe('addChildLevels', () => {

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
  });

  describe('moreClicked', () => {

    it('should show delete confirmation model for system level wbs', () => {
      component.queryWbsItemsInUse = () => {
        return of(false)
      };
      component.moreClicked(MoreKeys.Duplicate);
      component.wbsRow.wbs = new WbsItem();
      component.wbsRow.wbs.id = '1';
      component.wbsRow.wbs.wbsType = new WbsType();

      component.wbsTypeClient = WbsTypeClients.system;

      // const elem1 = document.getElementById('wbsItemsDeleteConfirmModal') as HTMLElement;
      // expect(elem1).toBeFalsy;
      const queryWbsItemsInUse = jest.spyOn(component, 'queryWbsItemsInUse');
      jest.spyOn(component.wbsItemsCantDeleteModal, 'show');
      queryWbsItemsInUse.mockReturnValue(of(true) as any);

      component.moreClicked(MoreKeys.Delete);
      expect(component.wbsItemsCantDeleteModal.show).toHaveBeenCalled();

      queryWbsItemsInUse.mockReturnValue(of(false) as any);
      jest.spyOn(component.wbsItemsDeleteConfirmModal, 'show');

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
      const spy = jest.spyOn(component, 'deleteWbs');
      component.moreClicked(MoreKeys.Delete);
      expect(spy).toHaveBeenCalled();
    });

    it('should show delete confirmation model for estimate level wbs', () => {
      component.queryWbsItemsInUse = () => {
        return of(false)
      };

      component.wbsRow = new EditingWbsRow(new WbsItem());
      component.wbsRow.nameLogic.setInitialValue('wbs1');
      component.queryWbsItemsInUse = (ids: string[]) => {
        return of(true)
      };

      component.wbsRow.wbs = wbsItem;

      component.wbsTypeClient = WbsTypeClients.estimate;

      const spy = jest.spyOn(component, 'showEstimateWbsItemsDeleteConfirmModal');
      component.moreClicked(MoreKeys.Delete);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('hasDuplication', () => {

    it('check for duplication', () => { // COVERAGE_ONLY
      component.parentWbsRows = [component.wbsRow];
      component.wbsRow.wbs = new WbsItem();

      component.wbsRow.wbs.id = '1';

      component.hasDuplication();
      expect(component.hasDuplication).toBeTruthy();
      component.setErrorId();
    });
  });

  describe('setErrorId', () => {

    it('set error ID for duplication', () => { // COVERAGE_ONLY
      component.parentWbsRows = [component.wbsRow];
      component.wbsRow.wbs = new WbsItem();

      component.wbsRow.wbs.id = '1';

      component.hasDuplication();
      expect(component.hasDuplication).toBeTruthy();
      component.setErrorId();
    });
  });

  describe('wbsItemsDeleteConfirmCancel', () => {

    it('should cancel WBS modal when there is error', () => {
      component.parentWbsRows = [component.wbsRow];
      component.wbsRow.wbs = new WbsItem();

      component.wbsRow.wbs.id = '1';
      const spy = jest.spyOn(component.wbsRow, 'setFocusOnErrorElement');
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

    it('should cancel the wbs items delete', () => {
      component.wbsRow = new EditingWbsRow(new WbsItem());
      component.wbsRow.codeLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
      component.wbsRow.codeLogic.errorCode = 'fieldMustBeFewerChars';
      const spy = jest.spyOn(component.wbsRow, 'setFocusOnErrorElement');

      component.wbsItemsDeleteConfirmCancel();
      fixture.detectChanges();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('saveOrUpdate', () => {

    it('Should save or update wbs', () => {
      const wbs = new EditingWbsRow(new WbsItem());
      wbs.isNewWbsRow = true;
      wbs.wbs.wbsType = new WbsType();
      wbs.codeLogic.setInitialValue('111');
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const spy1 = jest.spyOn(wbsLoadSaveStub, 'createWbsItem');

      component.saveOrUpdate(wbs);
      expect(spy1).toHaveBeenCalled();

      wbs.wbs.id = '5';
      wbs.codeLogic.setInitialValue('100');
      wbs.codeLogic.dirty = true;
      wbs.nameLogic.setInitialValue('new name');
      wbs.nameLogic.dirty = true;
      wbs.isNewWbsRow = false;
      const spy = jest.spyOn(wbsLoadSaveStub, 'updateWbsItem');

      component.saveOrUpdate(wbs);
      expect(spy).toHaveBeenCalled();

      wbs.codeLogic.dirty = false;
      wbs.nameLogic.dirty = false;
      component.saveOrUpdate(wbs);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('getBackgroundColor', () => {

    it('should be able to get background color', () => {
      expect(component.getBackgroundColor(1)).toMatch('E0E0E0');
      expect(component.getBackgroundColor(2)).toMatch('E5E5E5');
      expect(component.getBackgroundColor(3)).toMatch('E8E8E8');
      expect(component.getBackgroundColor(4)).toMatch('F0F0F0');
      expect(component.getBackgroundColor(5)).toMatch('F5F5F5');
      expect(component.getBackgroundColor(6)).toMatch('F8F8F8');
      expect(component.getBackgroundColor(7)).toMatch('FFFFFF');
    });
  });

  describe('wbsRowFocusOut', () => {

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
  });

  describe('deleteWbs', () => {

    it('Should delete wbs', () => {
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy("test", 2);
      component.wbsRow = new EditingWbsRow(wbsItem);

      component.wbsRow.nameLogic.setInitialValue('wbs1');
      component.parentWbsRows = new Array();
      component.parentWbsRows.push(component.wbsRow);
      const wbs = new EditingWbsRow(wbsItem);
      wbs.wbs.id = '001';
      component.parentWbsRows.push(wbs);
      component.allWbsRows = component.parentWbsRows;
      component.deleteWbs();

      component.wbsRow.wbs = wbs.wbs;

      const spy = jest.spyOn(component, 'deleteWbsFromCollection');
      component.deleteWbs();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('getLevelsForDeletion', () => {

    it('should be able to get levels for deletion', () => { // COVERAGE_ONLY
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
  });

  describe('wbsHierarchyNameFocus', () => {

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
  });

  describe('wbsItemsDeleteConfirmOk', () => {

    it('should confirm wbs item delete', () => {
      component.wbsRow = new EditingWbsRow(new WbsItem());
      component.wbsRow.wbs.id = '1';

      // Set up parent rows so getSiblingWbses doesn't return undefined
      component.parentWbsRows = [];
      component.allWbsRows = [];

      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const deleteWbsItemSpy = jest.spyOn(wbsLoadSaveStub, 'deleteWbsItem');
      const deleteWbsFromCollectionSpy = jest.spyOn(component, 'deleteWbsFromCollection');
      component.wbsItemsDeleteConfirmOk();

      expect(deleteWbsItemSpy).toHaveBeenCalled();
      expect(deleteWbsFromCollectionSpy).toHaveBeenCalled();
    });
  });

  describe('wbsRowFocus', () => {

    it('should focus wbs Item', () => { // COVERAGE_ONLY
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
  });

  describe('wbsHierarchyNameClick', () => {

    it('On wbsHierarchy Name Click', () => {
      component.wbsHierarchyNameClick({} as Event);
      fixture.detectChanges();

      expect(component.wbsHierarchyNameFocusByClick).toBeTruthy();
    });
  });

  describe('childrenHasError', () => {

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
  });

  describe('wbsCantDeleteConfirmOk', () => {

    it('On wbs cant delete', () => {
      component.wbsRow = new EditingWbsRow(new WbsItem());
      component.wbsRow.codeLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
      component.wbsRow.codeLogic.errorCode = 'fieldMustBeFewerChars';
      const spy = jest.spyOn(component.wbsRow, 'setFocusOnErrorElement');

      component.wbsCantDeleteConfirmOk();
      fixture.detectChanges();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('showEstimateWbsItemsDeleteConfirmModal', () => {

    it('Should show confirmModal when showEstimateWbsItemsDeleteConfirmModal is called with true ', () => {
      component.wbsTypeClient = WbsTypeClients.estimate;
      const spy = jest.spyOn(component.confirmModal, 'show');
      component.showEstimateWbsItemsDeleteConfirmModal(true);
      expect(spy).toHaveBeenCalled();
    });

    it('Should show confirmModal when showEstimateWbsItemsDeleteConfirmModal is called with false ', () => {
      component.wbsTypeClient = WbsTypeClients.estimate;
      component.wbsRow.wbs = new WbsItem();
      component.wbsRow.wbs.name = 'test';
      const spy = jest.spyOn(component.confirmModal, 'show');
      component.showEstimateWbsItemsDeleteConfirmModal(false);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('confirmDeleteOk', () => {

    it('Should call wbs service delete once user confirm to delete in popup', () => {
      component.wbsRow = new EditingWbsRow(new WbsItem());
      component.wbsRow.nameLogic.setInitialValue('wbs1');

      component.wbsRow.wbs = wbsItem;
      component.wbsRow.editingWbsRowParent = null;

      component.wbsTypeClient = WbsTypeClients.estimate;
      component.deleteWbsItemId = component.wbsRow.wbs.id;

      const wbs = new EditingWbsRow(new WbsItem());
      wbs.wbs.wbsType = new WbsType();
      wbs.nameLogic.setInitialValue('wbs1');
      component.parentWbsRows = new Array();
      component.parentWbsRows.push(wbs);

      component.allWbsRows = [];
      component.allWbsRows.push(wbs);
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveStub, 'deleteWbsItem').mockReturnValue(of(true) as any);

      component.confirmDeleteOk();
      const spy = jest.spyOn(component, 'wbsItemDelete');
      component.wbsTypeClient = WbsTypeClients.system;
      component.confirmDeleteOk();
      expect(spy).toHaveBeenCalled();

      // For confirm delete cancel
      component.confirmDeleteCancel();
    });
  });

  describe('onFocus', () => {

    it('on focusing text input with error',()=>{ // COVERAGE_ONLY
      const event = new TextInputComponent(null);
      event.textInput = new TextInputLogic();
      component.onFocus(event);

      event.textInput.errorCode = "fieldMustBeFewerChars";
      component.wbsRowItem = undefined;

      component.wbsRowItem = { nativeElement: { scrollIntoView: jest.fn() } } as ElementRef;
      component.onFocus(event);
      expect(component.wbsRowItem.nativeElement.scrollIntoView).toBeDefined();
    });
  });

  describe('onUnitSelected', () => {

    it('onUnitSelected', () => {

      component.wbsRow = new EditingWbsRow(new WbsItem());
      component.wbsRow.wbs.wbsType = new WbsType();

      const u1 = new UnitDto();
      u1.name = 'sqft';
      u1.code = 'sqft';
      const u2 = new UnitDto();
      u1.name = 'm2';
      u2.code = 'm2';

      const selection = new SuggestionSelection();
      const v = new UnitDto();
      v.name = 'sqft';
      v.code = 'sqft';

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
  });

  describe('onUnitEntered', () => {

    it('onUnitEntered', () => {

      component.wbsRow = new EditingWbsRow(new WbsItem());
      component.wbsRow.wbs.wbsType = new WbsType();

      const u1 = new UnitDto();
      u1.code = 'sqft';
      const u2 = new UnitDto();
      u2.code = 'm2';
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
  });

  describe('onKeyQuantityTypeSelected', () => {

    it("onKeyQuantityTypeSelected", () => {
      component.wbsRow = new EditingWbsRow(new WbsItem());
      component.wbsRow.wbs.wbsType = new WbsType();

      const kqt1 = new KeyQuantityType();
      kqt1.id = "1";
      kqt1.name = "kqt1";
      const kqt2 = new KeyQuantityType();
      kqt1.name = "kqt2";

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
  });

  describe('onKeyQuantityTypeEntered', () => {

    it("onKeyQuantityTypeEntered", () => {

      component.wbsRow = new EditingWbsRow(new WbsItem());
      component.wbsRow.wbs.wbsType = new WbsType();

      const kqt1 = new KeyQuantityType();
      kqt1.name = "kqt1";
      const kqt2 = new KeyQuantityType();
      kqt2.name = "kqt2";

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
  });

  describe('nameCssColClass', () => {

    it("nameCssColClass", () => {

      component.showUnit = true;
      component.showKeyQuantityType = true;
      expect(component.nameCssColClass).toBe("col-4");

      component.showKeyQuantityType = false;
      expect(component.nameCssColClass).toBe("col-6");

      component.showUnit = false;
      expect(component.nameCssColClass).toBe("col-7");
    });
  });

  describe('general', () => {

    it("nameEditComplete and codeEditComplete", () => { // COVERAGE_ONLY
      // set up data
      component.wbsRow.wbs = new WbsItem();
      component.wbsRow.wbs.wbsType = new WbsType();
      component.keyQuantityTypeSearchProvider
      component.nameEditComplete(false);
      component.codeEditComplete(false);

      component.nameEditComplete(true);
      component.codeEditComplete(true);

    });

    it(' should validate unit blur', () => {
      const wbsRow = new EditingWbsRow(wbsItem);
      wbsRow.wbs.id = '2';
      wbsRow.unitLogic.setInitialValue('1');

      component.wbsRow.wbs = wbsItem;
      component.wbsRow.wbs.id = '1';
      component.wbsRow.unitLogic.setInitialValue('1       ');

      component.parentWbsRows = [component.wbsRow, wbsRow];
      component.wbsRow.unitLogic.validateBlur();

      component.wbsRow.unitLogic.setInitialValue('11');
      expect(component.wbsRow.unitLogic.validateBlur()).toBeTruthy();
    });

    it(' should validate keyQuantityType blur', () => {
      const wbsRow = new EditingWbsRow(wbsItem);
      wbsRow.wbs.id = '2';
      wbsRow.keyQuantityTypeLogic.setInitialValue('1');

      component.wbsRow.wbs = wbsItem;
      component.wbsRow.wbs.id = '1';
      component.wbsRow.keyQuantityTypeLogic.setInitialValue('1       ');

      component.parentWbsRows = [component.wbsRow, wbsRow];
      component.wbsRow.keyQuantityTypeLogic.validateBlur();

      component.wbsRow.keyQuantityTypeLogic.setInitialValue('11');
      expect(component.wbsRow.keyQuantityTypeLogic.validateBlur()).toBeTruthy();
    });
  });

  describe('isCodeOrDescriptionHasError', () => {

    it('should disable level buttons', () => {
      component.parentWbsRows = [component.wbsRow];
      component.wbsRow.wbs = new WbsItem();

      component.wbsRow.codeLogic.errorCode = 'wbsItemCodeAlreadyExists';
      component.allWbsRows = component.parentWbsRows;
      component.setErrorId();
      expect(component.isCodeOrDescriptionHasError).toBe(true);
    });
  });

});
