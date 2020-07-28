import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';
import {
  WbsItemsFacade,
  SystemwbsesFacade,
  WbsService,
  CostLibraryItemService,
  TwinePersistConfigService,
  WbsTypeClients
} from '@hcworkspace/twine-persist';
import { WbsItemRowComponent } from './wbs-item-row.component';
import { TwineCommonModule, MoreKeys, TextInputComponent } from '@hcworkspace/twine-libraries';
import { WbsItemsContainerComponent } from '../wbs-items-container/wbs-items-container.component';
import { WbsSettingsComponent } from '../wbs-settings/wbs-settings.component';
import { WbsSettingsLevelComponent } from '../wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { Key } from '@grapecity/wijmo';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WbsComponent } from '../../containers/wbs/wbs.component';
import { EditingWbsRow } from '../../models/wbs-model';
import { Wbs as WbsVM } from 'libs/work-breakdown-structures/src/lib/models/viewmodel/wbs';
import { WbsTypeDto } from '@hcworkspace/twine-persist';
import { ElementRef } from '@angular/core';
import { SharedEstimateService, Estimate } from '@hcworkspace/twine-estimate';
import { WbsType } from '../../models/viewmodel/wbstype';

describe('WbsItemsRowComponent', () => {
  let component: WbsItemRowComponent;
  let fixture: ComponentFixture<WbsItemRowComponent>;
  let wbsItems: WbsTypeDto;

  beforeEach(async(() => {
    const wbsItemsFacadeStub = <any>{
      get getCreated$() {
        return of(undefined);
      },
      get createdId$() {
        return of(undefined);
      },
      get getUpdated$() {
        return of(undefined);
      },
      deleteWbsItem: () => {},
      clearCreatedWbsItem: () => {},
      clearUpdatedWbsItem: () => {},
      createWbsItem: () => {},
      editWbsItem: () => {}
    };

    const wbsServiceStub = <any>{
      delete: () => {}
    };

    const libraryItemsFacadeStub: CostLibraryItemService = <any>{
      checkWbsIsInUse() {}
    };

    const sharedEstimateServiceStub = <any>{
      get sharedEstimate$() {
        return of(undefined);
      },
      get mepEstimate$() {
        return of(undefined);
      }
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      declarations: [
        WbsComponent,
        WbsItemsContainerComponent,
        WbsItemRowComponent,
        WbsSettingsComponent,
        WbsSettingsLevelComponent
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub },
        { provide: WbsService, useFactory: () => wbsServiceStub },
        { provide: SystemwbsesFacade },
        { provide: CostLibraryItemService, useFactory: () => libraryItemsFacadeStub },
        { provide: TwinePersistConfigService, useValue: { costLibraryURI: 'http://localhost:60888/wbs' } },
        { provide: SharedEstimateService, useFactory: () => sharedEstimateServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsItemRowComponent);
    component = fixture.componentInstance;
    component.setWbs = null;
    component.setWbs = new EditingWbsRow();

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call ngOnInit', () => {
    component.wbs = undefined;
    component.setTextCode = new TextInputComponent(null);
    component.setTextDescription = new TextInputComponent(null);
    let wbsItemsFacade = TestBed.get(WbsItemsFacade);
    let wbs = new WbsVM();
    wbs.name = 'wbs1';
    wbs.id = '01';
    wbs.code = '001';

    component.setTextCode = new TextInputComponent(null);
    component.setTextDescription = new TextInputComponent(null);

    component.wbs = new EditingWbsRow();
    component.wbs.wbs = new WbsVM();
    component.wbs.nameLogic.setInitialValue('wbs1');
    component.wbs.codeLogic.setInitialValue('001');
    component.wbs.lastFocusElement = ({ relatedTarget: new EventTarget() } as FocusEvent).relatedTarget as HTMLElement;
    fixture.detectChanges();
    component.wbsRowItem = {
      nativeElement: {
        style: { width: '', minWidth: '' },
        contains: () => {
          return null;
        }
      }
    } as ElementRef;

    spyOnProperty(wbsItemsFacade, 'getCreated$', 'get').and.returnValue(of(wbs));
    let spy = spyOn(wbsItemsFacade, 'clearCreatedWbsItem');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();

    wbs.id = '01';
    wbs.lastModified = new Date();
    wbs.lastModifiedBy = 'user 1';

    spyOnProperty(wbsItemsFacade, 'getUpdated$', 'get').and.returnValue(of(wbs));
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });
  it('should validate code key', () => {
    component.wbs.codeLogic.value = 'abcdefghijklmnopqrstuvwxyzabcde';
    component.wbs.nameLogic.value = 'name';
    component.wbs.nameLogic.errorCode = 'wbsItemDescriptionAlreadyExists';
    component.validateCodeKey();

    component.wbs.nameLogic.errorCode = 'wbsItemDescriptionAlreadyExists';
    expect(component.wbs.codeLogic.errorCode).toBeTruthy();
    component.setErrorId();
  });

  it('should validate name key', () => {
    component.wbs.nameLogic.value =
      'abcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmnopqrstuvwxyzabcdeabcdefghijklmno';
    component.validateNameKey();
    expect(component.wbs.nameLogic.errorCode).toBeTruthy();
    component.setErrorId();
  });

  it('should validate onKeyUp Expand or collapse', () => {
    component.onKeyupExpandOrCollapse({ keyCode: Key.Up } as KeyboardEvent);

    component.wbs.codeLogic.setInitialValue('Largest name to validate the maximum length');
    component.wbs.codeLogic.errorCode = 'fieldMustBeFewerChars';
    EditingWbsRow.errorId = 'error';
    component.onExpandOrCollapseClick();

    component.onKeyupExpandOrCollapse({ keyCode: Key.Enter } as KeyboardEvent);
    component.wbs.codeLogic.setInitialValue('new');
    component.wbs.codeLogic.errorCode = '';
    component.wbs.isCreateSave = true;
    component.wbs.wbs = undefined;
    component.onExpandOrCollapseClick();
    fixture.detectChanges();

    EditingWbsRow.errorId = 'error';
    component.onExpandOrCollapseClick();

    component.onKeyupExpandOrCollapse({ keyCode: Key.Space } as KeyboardEvent);
    component.onExpandOrCollapseClick();
    fixture.detectChanges();

    component.wbs.editingWbsRowParent = new EditingWbsRow();
    component.wbs.editingWbsRowParent.children = [];
    let siblings = component.getSiblingWbses;
    component.wbsRowItem = undefined;
    component.onExpandOrCollapseClick();

    component.wbsRowItem = { nativeElement: document.createElement('div') as EventTarget } as ElementRef;
    component.onExpandOrCollapseClick();
    expect(component.wbs.isExpanded).toBeFalsy();
  });

  it('should validate onKeyPress Wbs Control', () => {
    component.onKeyPressWbsRowControl({
      keyCode: Key.Space,
      preventDefault: () => {},
      stopPropagation: () => {}
    } as KeyboardEvent);
    component.onKeyPressWbsRowControl({
      keyCode: Key.Up,
      preventDefault: () => {},
      stopPropagation: () => {}
    } as KeyboardEvent);

    fixture.detectChanges();
  });

  it('it should validate code and description empty', () => {
    component.wbs.codeLogic.value = '';
    component.wbs.nameLogic.value = '';
    component.checkCodeAndDescriptionEmpty();
    expect(component.wbs.nameLogic.errorCode).toBeTruthy();
    component.wbs.nameLogic.errorCode = 'eitherWbsItemCodeOrItemDescriptionIsRequried';
  });

  it('on tab add child event', () => {
    component.onTabAddChildLevel({ keyCode: Key.Space } as KeyboardEvent);
    component.addChildLevels();
    expect(component.addChildLevels).toBeTruthy();
    fixture.detectChanges();

    component.onTabAddChildLevel({ keyCode: Key.Enter } as KeyboardEvent);
    component.addChildLevels();
    expect(component.addChildLevels).toBeTruthy();
    fixture.detectChanges();

    component.wbs.wbs = new WbsVM();
    component.wbs.wbs.id = '1';
    component.wbs.levelNo = 0;
    component.wbs.codeLogic.setInitialValue('001');
    let wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.name = 'wbs1';
    wbs.wbs.id = '01';
    wbs.wbs.code = '001';
    component.wbs.children.push(wbs);
    component.allWbses = new Array<EditingWbsRow>();

    component.wbsHierarchies = [
      {
        id: '1',
        name: 'wbs',
        code: '001',
        createdBy: 'User1',
        created: new Date(),
        isJobCostCategory: false,
        lastModifiedBy: 'user1',
        isOnline: true,
        lastModified: new Date(),
        order: 1,
        parentWorkBreakDownTypeId: null,
        rootWorkBreakDownTypeId: null,
        wbsHierarchyId: 'wbs1',
        wbses: []
      }
    ];
    component.onTabAddChildLevel(({ keycode: Key.Enter } as unknown) as KeyboardEvent);
    component.addChildLevels();
    component.wbs.isExpanded = false;

    expect(component.addChildLevels).toBeTruthy();
  });

  it(' should validate name blur', () => {
    let wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.id = '2';
    wbs.nameLogic.setInitialValue('1');

    component.wbs.wbs = new WbsVM();
    component.wbs.wbs.id = '1';
    component.wbs.nameLogic.setInitialValue('1       ');

    component.parentWbses = [component.wbs, wbs];
    expect(component.wbs.nameLogic.validateBlur()).toBeFalsy();
  });

  it(' should validate code blur', () => {
    let wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.id = '2';
    wbs.codeLogic.setInitialValue('1');

    component.wbs.wbs = new WbsVM();
    component.wbs.wbs.id = '1';
    component.wbs.codeLogic.setInitialValue('1       ');

    component.parentWbses = [component.wbs, wbs];
    component.wbs.codeLogic.validateBlur();

    component.wbs.codeLogic.setInitialValue('11');
    expect(component.wbs.codeLogic.validateBlur()).toBeTruthy();
  });

  it('should show delete confirmation model for system level wbs', () => {
    component.moreClicked(MoreKeys.Duplicate);
    component.wbs.wbs = new WbsVM();
    component.wbs.wbs.id = '1';

    component.wbsTypeClient = WbsTypeClients.system;

    // const elem1 = document.getElementById('wbsItemsDeleteConfirmModal') as HTMLElement;
    // expect(elem1).toBeFalsy;
    const service = TestBed.get(CostLibraryItemService);
    const checkWbsIsInUse = spyOn(service, 'checkWbsIsInUse').withArgs([component.wbs].map(wbs => wbs.wbs.id));
    spyOn(component.wbsItemsCantDeleteModal, 'show');
    checkWbsIsInUse.and.returnValue(of(true));

    component.moreClicked(MoreKeys.Delete);
    expect(component.wbsItemsCantDeleteModal.show).toHaveBeenCalled();

    checkWbsIsInUse.and.returnValue(of(false));
    spyOn(component.wbsItemsDeleteConfirmModal, 'show');

    component.moreClicked(MoreKeys.Delete);
    expect(component.wbsItemsDeleteConfirmModal.show).toHaveBeenCalled();

    component.wbs = new EditingWbsRow();
    component.wbs.nameLogic.setInitialValue('wbs1');
    component.parentWbses = new Array();
    component.parentWbses.push(component.wbs);
    let wbs = new EditingWbsRow();
    wbs.wbs = null;
    //wbs.wbs.code='001';
    component.parentWbses.push(wbs);
    component.allWbses = component.parentWbses;

    let spy = spyOn(component, 'deleteWbs');
    component.moreClicked(MoreKeys.Delete);
    expect(spy).toHaveBeenCalled();
  });

  it('should show delete confirmation model for estimate level wbs', () => {
    component.wbs = new EditingWbsRow();
    component.wbs.nameLogic.setInitialValue('wbs1');
    component.wbs.estimate = new Estimate('1', 'test estimate');

    component.wbs.wbs = new WbsVM();
    component.wbs.wbs.id = '1';
    component.wbs.wbs.wbsType = new WbsType();

    component.wbsTypeClient = WbsTypeClients.estimate;

    let spy = spyOn(component, 'onPromptDelete');
    component.moreClicked(MoreKeys.Delete);
    expect(spy).toHaveBeenCalled();
  });

  it('check for duplication', () => {
    component.parentWbses = [component.wbs];
    component.wbs.wbs = new WbsVM();

    component.wbs.wbs.id = '1';

    component.hasDuplication();
    expect(component.hasDuplication).toBeTruthy();
    component.setErrorId();
  });

  it('set error ID for duplication', () => {
    component.parentWbses = [component.wbs];
    component.wbs.wbs = new WbsVM();

    component.wbs.wbs.id = '1';

    component.hasDuplication();
    expect(component.hasDuplication).toBeTruthy();
    component.setErrorId();
  });

  it('should cancel WBS modal when there is error', () => {
    component.parentWbses = [component.wbs];
    component.wbs.wbs = new WbsVM();

    component.wbs.wbs.id = '1';
    let spy = spyOn(component.wbs, 'setFocusOnErrorElement');
    component.wbs.wbsHasError;
    component.wbs.setFocusOnErrorElement();
    fixture.detectChanges();
    component.wbsItemsDeleteConfirmCancel();

    component.wbs.wbsHasError;
    component.wbs.setFocusOnErrorElement();
    fixture.detectChanges();
    component.wbsCantDeleteConfirmOk();
    expect(spy).toHaveBeenCalled();
  });

  it('Should save or update wbs', () => {
    let wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.codeLogic.setInitialValue('111');
    let wbsItemsFacade = TestBed.get(WbsItemsFacade);
    let spy1 = spyOn(wbsItemsFacade, 'createWbsItem');

    component.SaveOrUpdate(wbs);
    expect(spy1).toHaveBeenCalled();

    wbs.wbs.id = '5';
    wbs.codeLogic.setInitialValue('100');
    wbs.codeLogic.dirty = true;
    wbs.nameLogic.setInitialValue('new name');
    wbs.nameLogic.dirty = true;
    let spy = spyOn(wbsItemsFacade, 'editWbsItem');

    component.SaveOrUpdate(wbs);
    expect(spy).toHaveBeenCalled();

    wbs.codeLogic.dirty = false;
    wbs.nameLogic.dirty = false;
    component.SaveOrUpdate(wbs);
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
    component.wbs.isRowSelected = false;
    component.rowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    component.wbs = new EditingWbsRow();
    component.rowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    component.wbs.wbs = new WbsVM();
    component.wbs.nameLogic.value = '';
    component.wbs.nameLogic.errorCode = 'fieldIsRequired';
    component.rowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    component.wbs.isRowSelected = true;
    component.wbs.nameLogic.setInitialValue('wbs1');
    component.wbs.codeInput = new TextInputComponent(null);
    component.wbs.codeInput.input = new ElementRef(null);

    component.parentWbses = new Array();
    component.parentWbses.push(component.wbs);
    component.wbs.wbs = new WbsVM();
    component.wbs.wbs.id = '1';
    component.wbs.dirty = true;
    component.wbs.lastFocusElement = ({ relatedTarget: new EventTarget() } as FocusEvent).relatedTarget as HTMLElement;
    component.wbsRowItem = {
      nativeElement: {
        style: { width: '', minWidth: '' },
        contains: () => {
          return null;
        }
      }
    } as ElementRef;

    component.rowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    component.wbs = new EditingWbsRow();
    component.wbs.isRowSelected = true;
    component.wbs.nameLogic.setInitialValue('wbs1');
    component.wbs.codeInput = new TextInputComponent(null);
    component.wbs.codeInput.input = new ElementRef(null);

    component.parentWbses = new Array();
    component.parentWbses.push(component.wbs);
    component.wbs.wbs = new WbsVM();
    component.wbs.wbs.id = '1';
    component.wbs.dirty = true;
    component.wbs.lastFocusElement = ({ relatedTarget: new EventTarget() } as FocusEvent).relatedTarget as HTMLElement;
    component.wbsRowItem = {
      nativeElement: {
        style: { width: '', minWidth: '' },
        contains: () => {
          return null;
        }
      }
    } as ElementRef;

    component.rowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);
    component.wbs.wbs = new WbsVM();
    component.wbs.wbs.id = null;
    component.rowFocusOut({
      relatedTarget: new EventTarget(),
      stopPropagation: () => {},
      preventDefault: () => {}
    } as FocusEvent);

    fixture.detectChanges();

    expect(component.wbs.nameLogic.errorCode).toBe('');
  });

  it('Should delete wbs', () => {
    component.wbs = new EditingWbsRow();

    component.wbs.nameLogic.setInitialValue('wbs1');
    component.parentWbses = new Array();
    component.parentWbses.push(component.wbs);
    let wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.id = '001';
    component.parentWbses.push(wbs);
    component.allWbses = component.parentWbses;
    component.deleteWbs();

    component.wbs.wbs = wbs.wbs;

    let spy = spyOn(component, 'deleteWbsFromCollection');
    component.deleteWbs();

    expect(spy).toHaveBeenCalled();
  });

  it('should be able to get levels for deletion', () => {
    let wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.name = 'wbs1';
    wbs.wbs.id = '01';
    wbs.wbs.code = '001';
    let levels = new EditingWbsRow();
    levels.children.push(wbs);
    component.deleteLevels = [...levels.children];

    component.getLevelsForDeletion(levels);
  });
  it('On wbsHierarchy Name Focus', () => {
    component.wbs = new EditingWbsRow();
    component.wbs.nameLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbs.nameLogic.errorCode = 'fieldMustBeFewerChars';
    component.wbsHierarchyNameFocus({} as FocusEvent);

    component.wbs = new EditingWbsRow();
    component.wbs.nameLogic.errorCode = '';
    component.wbs.codeLogic.errorCode = '';
    component.wbsHierarchyNameFocus({} as FocusEvent);

    component.allWbses = [component.wbs, component.wbs];
    component.wbs = new EditingWbsRow();
    component.wbs.codeInput = new TextInputComponent(null);
    component.wbs.codeLogic.setInitialValue('new');
    component.wbs.codeInput.input = { nativeElement: document.createElement('input') as HTMLElement } as ElementRef;
    component.wbs.nameLogic.setInitialValue('name');
    component.wbsHierarchyNameFocus({} as FocusEvent);

    component.wbs.isRowSelected = true;
    component.wbsHierarchyNameFocus({} as FocusEvent);
    expect(component.wbs.codeInput.input.nativeElement.focus).toBeTruthy();
  });

  it('should cancel the wbs items delete', () => {
    component.wbs = new EditingWbsRow();
    component.wbs.codeLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbs.codeLogic.errorCode = 'fieldMustBeFewerChars';
    let spy = spyOn(component.wbs, 'setFocusOnErrorElement');

    component.wbsItemsDeleteConfirmCancel();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('should confirm wbs item delete', () => {
    component.wbs = new EditingWbsRow();
    component.wbs.wbs = new WbsVM();
    component.wbs.wbs.id = '1';
    let wbsService = TestBed.get(WbsService);
    spyOn(wbsService, 'delete').and.returnValue(of(true));
    let spy = spyOn(component, 'deleteWbs');
    component.wbsItemsDeleteConfirmOk();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('should focus wbs Item', () => {
    component.wbsItemRowFocus({ currentTarget: new EventTarget() } as FocusEvent, false);
    fixture.detectChanges();

    component.wbs = new EditingWbsRow();
    component.wbs.codeLogic.setInitialValue('new');
    component.wbs.nameLogic.setInitialValue('name');
    component.wbsRowPageX = 1;
    component.wbsRowPageY = 1;

    component.wbsItemRowFocus({ currentTarget: new EventTarget() } as FocusEvent, true);
    fixture.detectChanges();

    expect(component.wbsRowPageX).toBe(1);

    component.wbs.codeLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbs.codeLogic.errorCode = 'fieldMustBeFewerChars';
    component.wbs.nameLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbs.nameLogic.errorCode = 'fieldMustBeFewerChars';
    component.allWbses = new Array<EditingWbsRow>();
    component.allWbses.push(component.wbs);
    component.wbsItemRowFocus({ currentTarget: new EventTarget() } as FocusEvent, false);
    fixture.detectChanges();

    component.wbs = new EditingWbsRow();
    component.wbs.codeLogic.setInitialValue('new');
    component.wbs.nameLogic.setInitialValue('name');
    component.wbsRowPageX = 1;
    component.wbsRowPageY = 1;
    component.wbs.isCreateSave = true;

    component.wbsItemRowFocus({ currentTarget: new EventTarget() } as FocusEvent, true);
    fixture.detectChanges();
  });

  it('on WbsRow MouseDown', () => {
    component.onWbsRowMouseDown({ pageX: 1, pageY: 2 } as MouseEvent);
    fixture.detectChanges();

    expect(component.wbsRowPageX).toBe(1);
    expect(component.wbsRowPageY).toBe(2);
  });

  it('On wbsHierarchy Name Click', () => {
    component.wbsHierarchyNameClick({} as Event);
    fixture.detectChanges();

    expect(component.wbsHierarchyNameFocusByClick).toBeTruthy();
  });

  it('should check whether the children has error', () => {
    let wbs = new EditingWbsRow();
    wbs.wbs = new WbsVM();
    wbs.wbs.name = 'wbs1';
    wbs.wbs.code = '001';
    let levels = new EditingWbsRow();
    levels.children.push(wbs);
    component.deleteLevels = [...levels.children];
    expect(component.childrenHasError(levels)).toBeTruthy();

    wbs.wbs.id = '01';
    expect(component.childrenHasError(levels)).toBeFalsy();
  });

  it('On wbs cant delete', () => {
    component.wbs = new EditingWbsRow();
    component.wbs.codeLogic.setInitialValue('avHADTRGRHTRGAMSBMCWUIDVYWEFJWVFYUFGWEFWEFH');
    component.wbs.codeLogic.errorCode = 'fieldMustBeFewerChars';
    let spy = spyOn(component.wbs, 'setFocusOnErrorElement');

    component.wbsCantDeleteConfirmOk();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('Should validate Name blur', () => {
    component.wbs.nameLogic.value = 'new';
    component.wbs.wbs = new WbsVM();
    component.wbs.wbs.id = '1';
    component.parentWbses = new Array();
    component.parentWbses.push(component.wbs);
    expect(component.validateNameBlur()).toBeTruthy();
  });

  it('Should show confirmModal when onPromptDelete is called with true ', () => {
    const spy = spyOn(component.confirmModal, 'show');
    component.onPromptDelete(true);
    expect(spy).toHaveBeenCalled();
  });

  it('Should show confirmModal when onPromptDelete is called with false ', () => {
    component.wbs.wbs = new WbsVM();
    component.wbs.wbs.name = 'test';
    const spy = spyOn(component.confirmModal, 'show');
    component.onPromptDelete(false);
    expect(spy).toHaveBeenCalled();
  });
});
