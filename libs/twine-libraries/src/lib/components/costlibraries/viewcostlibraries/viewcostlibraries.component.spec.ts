import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Store, StoreModule } from '@ngrx/store';

import { ViewCostLibrariesComponent } from './viewcostlibraries.component';
import { CostLibrariesFacade, SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { TestHelper } from '../../../../test/TestHelper';
import { CostLibraryDto } from '@hcworkspace/twine-persist';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { Router } from '@angular/router';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { BsConfirmModalComponent } from '../../../common/modals/bs-confirm-modal.component';

// Share w/ others
export const costLibrariesFacadeStub = <any>{
  get allCostlibraries$() {
    return of([]);
  },
  updateCostLibrary: () => { },
  deleteCostLibrary: () => { },
  loadAll() { }
};

export const systemWbsesFacadeStub = <any>{
  get isSystemWbsesLoaded$() {
    return of(true);
  }
};

const routerMock = {
  navigate: () => { }
}

describe(ViewCostLibrariesComponent.name, () => {
  let component: ViewCostLibrariesComponent;
  let fixture: ComponentFixture<ViewCostLibrariesComponent>;
  let library: CostLibraryDto;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ViewCostLibrariesComponent],
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule, TranslocoTestingModule,
        TranslocoLocaleModule.init(), StoreModule.forRoot({}), TwineCommonModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: Store }, { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub }, { provide: Router, useFactory: () => routerMock },
      { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewCostLibrariesComponent);
    component = fixture.componentInstance;
    library = {
      name: null,
      id: '123',
      isOnline: false
    }
    fixture.detectChanges();
  });

  afterEach(() => {
    library = null
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onInit', () => {
    it('should assign systemwbses observables.', () => {
      const costlibrariesFacadeStub = TestBed.get(CostLibrariesFacade);
      let costLibrary:CostLibraryDto[]=[{id:'1',isOnline:true,name:'cost1'},{id:'2',isOnline:true,name:'cost2'}];
      spyOnProperty(costlibrariesFacadeStub, 'allCostlibraries$').and.returnValue(of(costLibrary));

      const testFixture = TestBed.createComponent(ViewCostLibrariesComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();
      expect(subject.newCostLibraries$).toBeTruthy();
    });
  });

  it('should display more menu items', () => {
    component.getMoreItems(library);
    fixture.detectChanges();
    expect(component.moreMenuItems).toBeTruthy();

    library.isOnline=true;
    component.getMoreItems(library);
    fixture.detectChanges();
    expect(component.moreMenuItems).toBeTruthy();
  });

  it('should update status flag', () => {
    var del = HTMLInputElement
    var cdto = { "id": library.id, "IsOnline": library.isOnline };
    const patch = new JsonPatch();
    patch.replace("isOnline", cdto.IsOnline);
    library.isOnline = true;

    const editCostTypeSpy = spyOn(costLibrariesFacadeStub, 'updateCostLibrary').and.callThrough();
    component.moreClicked('Enable Library Sharing', library);
    fixture.detectChanges();
    expect(editCostTypeSpy).toHaveBeenCalled();

    library.isOnline = false;
    component.moreClicked('Disable Library Sharing', library);
    fixture.detectChanges();
    expect(editCostTypeSpy).toHaveBeenCalled();
  });

  it('should display the delete popup', () => {
    // const elem = document.getElementById("dialog-box") as HTMLElement;
    // expect(elem).toBeNull();

    const spy = spyOn(component, 'showDeletePopup');
    component.moreClicked('delete', library);
    fixture.detectChanges();
    const elem1 = document.getElementById("dialog-box") as HTMLElement;
    expect(elem1).toBeDefined();
    expect(spy).toHaveBeenCalled();
  });

  it('should delete cost library', () => {
    component.costLibraryDeleteConfirmModal=new BsConfirmModalComponent();
    const spy = spyOn(component, 'showCostLibraryDeleteConfirmModal')
    component.showDeletePopup(library);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('should delete cost library', () => {
    component.costLibraryDeleteConfirmModal=undefined;
    component.showCostLibraryDeleteConfirmModal();

    component.costLibraryDeleteConfirmModal=new BsConfirmModalComponent();
    component.showCostLibraryDeleteConfirmModal();
    fixture.detectChanges();
  });

  it('on Tab by space key should navigate to respective Cost Library page', () => {
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.onTabCostLibraryNavigation({ keyCode: 32 } as KeyboardEvent, library);
    fixture.detectChanges();
    expect(routerSpy).toHaveBeenCalled();

    component.onTabCostLibraryNavigation({ keyCode: 15 } as KeyboardEvent, library);
    fixture.detectChanges();

    component.onTabCostLibraryNavigation({ keyCode: 13 } as KeyboardEvent, library);
    fixture.detectChanges();
    expect(routerSpy).toHaveBeenCalled();
  });

  it('should call deleteCostLibrary with the object in the facade that particular cost library should be deleted when clicking confirmOk()', () => {
    component.deleteCostLibraryDto=undefined;
    component.confirmOk();
    
    const costLibrariesFacade = TestBed.get(CostLibrariesFacade);

    spyOn(costLibrariesFacade, 'deleteCostLibrary').and.callFake((costLibraryDto: CostLibraryDto) => expect(costLibraryDto === library));
    component.deleteCostLibraryDto = library;
    fixture.detectChanges();
    component.confirmOk();
    expect(component.deleteCostLibraryDto).toEqual(null);
  });

  it('should call confirmCancel() after clicking CANCEL button in delete confirmation modal', () => {
    component.confirmCancel();
    expect(component.deleteCostLibraryDto).toEqual(null);
  });
});
