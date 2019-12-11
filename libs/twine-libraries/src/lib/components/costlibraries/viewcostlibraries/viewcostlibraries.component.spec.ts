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
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule, StoreModule.forRoot({}), TwineCommonModule],
      providers: [{ provide: Store }, { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub }, { provide: Router, useFactory: () => routerMock },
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

  it('should display UI elements', () => {
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([
      'default-cost-library-container-info',
      'default-cost-library-card-name',
      'cost-libraries-card-date-info'
    ]);
  });

  describe('onInit', () => {
    it('should assign systemwbses observables.', () => {
      const costlibrariesFacadeStub = TestBed.get(CostLibrariesFacade);
      spyOnProperty(costlibrariesFacadeStub, 'allCostlibraries$').and.returnValue(of([]));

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
  });

  it('should update status flag', () => {
    var del = HTMLInputElement
    var cdto = { "id": library.id, "IsOnline": library.isOnline };
    const patch = new JsonPatch();
    patch.replace("isOnline", cdto.IsOnline);
    library.isOnline = true;

    const editCostTypeSpy = spyOn(costLibrariesFacadeStub, 'updateCostLibrary').and.callThrough();
    component.moreClicked('Enable Library Sharing', library, null);
    fixture.detectChanges();
    expect(editCostTypeSpy).toHaveBeenCalled();
  });

  it('should display the delete popup', () => {
    const elem = document.getElementById("dialog-box") as HTMLElement;
    expect(elem).toBeFalsy;

    component.moreClicked('delete', library, null);
    fixture.detectChanges();
    const elem1 = document.getElementById("dialog-box") as HTMLElement;
    expect(elem1).toBeTruthy;
  });

  it('should delete cost library', () => {
    component.showDeletePopup(library);
    fixture.detectChanges();
    expect(library).toBeFalsy;
  });

  it('on Tab by enter key should navigate to Cost Library page', () => {
    component.onTabSampleCostLibraryNavigation({ keyCode: 13 } as KeyboardEvent);
    fixture.detectChanges();
  });

  it('on Tab by space key should navigate to Cost Library page', () => {
    component.onTabSampleCostLibraryNavigation({ keyCode: 32 } as KeyboardEvent);
    fixture.detectChanges();
  });

  it('on Tab by enter key should navigate to respective Cost Library page', () => {
    component.onTabCostLibraryNavigation({ keyCode: 13 } as KeyboardEvent, library);
    fixture.detectChanges();
  });

  it('on Tab by space key should navigate to respective Cost Library page', () => {
    component.onTabCostLibraryNavigation({ keyCode: 32 } as KeyboardEvent, library);
    fixture.detectChanges();
  });

  it('should call deleteCostLibrary with the object in the facade that particular cost library should be deleted when clicking confirmOk()', () => {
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
