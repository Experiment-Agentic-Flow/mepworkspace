import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemlevelTablesComponent } from './systemlevel-tables.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { TwineCommonModule } from '../../common/twine-common.module';
import { TestHelper } from '../../../test/TestHelper';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { FormsModule } from '@angular/forms';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { SnackbarService } from '../../common/snackbar/SnackbarService';
import { BsConfirmModalComponent, ConfirmModalData } from '../../common/modals/bs-confirm-modal.component';
import { Key } from 'wijmo/wijmo';
import { BaseModalData } from '../../common/modals/bs-base-modal';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { WbsDto } from 'apps/twineui/src/app/dto/wbs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

export const systemWbsesFacadeStub = <any>{
  get allSystemWbses$() {
    return of([]);
  },
  get deletedWbsType$() {
    return of([]);
  },
  clearSelectedWbsTypes() { },
  clearDeletedWbsType() { },
  loadAllSystemWbses() { }
};
describe('SystemlevelTablesComponent', () => {
  let component: SystemlevelTablesComponent;
  let fixture: ComponentFixture<SystemlevelTablesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SystemlevelTablesComponent],
      imports: [
        RouterTestingModule,
        MatIconModule,
        TwineCommonModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      providers: [{ provide: Store }, { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub }, { provide: CostLibraryService }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemlevelTablesComponent);
    component = fixture.componentInstance;
    let allWbsTypeDtos: WbsTypeDto[] = [];
    
    //All WbsType
    let wbsType = new WbsTypeDto();
    wbsType.id = '2';
    wbsType.name = 'test';
    wbsType.order = 21;
    wbsType.parentWorkBreakDownTypeId = '1';
    wbsType.rootWorkBreakDownTypeId = '2';
    wbsType.wbsHierarchyId = '22';
    wbsType.isOnline = false;
    wbsType.isJobCostCategory = false;
    wbsType.wbses = new WbsDto()
    allWbsTypeDtos.push(wbsType);

    wbsType = new WbsTypeDto();
    wbsType.id = '3';
    wbsType.name = 'test test';
    wbsType.order = 31;
    wbsType.parentWorkBreakDownTypeId = '2';
    wbsType.rootWorkBreakDownTypeId = '3';
    wbsType.wbsHierarchyId = '32';
    wbsType.isOnline = true;
    wbsType.isJobCostCategory = false;
    wbsType.wbses = new WbsDto()
    allWbsTypeDtos.push(wbsType);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display required section UI items', () => {
    const helper = new TestHelper(fixture.debugElement);
    let elementBsDropdown = helper.getElementById('new-library-text-button');
    expect(elementBsDropdown.textContent).toContain(component.menuItems[0].text);
    /*
    expect(elementBsDropdown.textContent).toContain(component.menuItems[1].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[2].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[3].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[4].text);
    */
   // TODO: Expectation
  //  expect(elementBsDropdown.textContent).toContain(component.getElementText('libraries.systemLevelTables.newTable'));

    let sectionTitle = helper.getElementById('system-level-tables');
    expect(sectionTitle.textContent).toBeTruthy();
  });

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['grid-icon-button']);
  });

  it('showConfirmModalData', () => {
    const data = new BsConfirmModalComponent();
    const data1 = new ConfirmModalData();
    component.showConfirmModalData();
    expect(component.wbsTypeDeleteConfirmModal.show).toBeTruthy();
  });

  it('showCantChangeOnlineModal', () => {
    const data = new BaseModalData();
    component.showCantChangeOnlineModal();
    expect(component.wbsTypeCantChangeOnlineModal.show).toBeTruthy();
  });
  it('showCantChangeOnlineModal', () => {
    const data = new BaseModalData();
    component.showCantChangeOnlineModal();
    expect(component.wbsTypeCantChangeOnlineModal.show).toBeTruthy();
  });

  it('showCantDeleteModal', () => {
    const data = new BaseModalData();
    component.showCantDeleteModal();
    expect(component.wbsTypeCantDeleteModal.show).toBeTruthy();
  });

  it('should close model popup on cancel', () => {
    component.confirmCancel();
    expect(component.deleteWbsTypeDto ).toBeUndefined();
  });

  it('should check onkeypress', () => {
    let event = { keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPress(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();

    event = { keyCode: Key.Tab, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPress(event);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });
});
