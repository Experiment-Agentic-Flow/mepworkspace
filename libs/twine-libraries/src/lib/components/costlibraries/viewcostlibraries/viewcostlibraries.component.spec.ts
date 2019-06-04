import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Store, StoreModule } from '@ngrx/store';

import { ViewCostLibrariesComponent } from './viewcostlibraries.component';
import { MoreMenuComponent, MoreKeys } from '../../../common/MoreMenuComponent';
import { CostLibrariesFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { TestHelper } from '../../../../test/TestHelper';
import { CostLibraryDto } from '@hcworkspace/twine-persist';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { PrimaryButtonComponent } from './../../../common/buttons/PrimaryButtonComponent';

// Share w/ others
export const costLibrariesFacadeStub = <any>{
  get allCostlibraries$() {
    return of([]);
  },
  updateCostLibrary: () => { },
  loadAll() { }
};

describe(ViewCostLibrariesComponent.name, () => {
  let component: ViewCostLibrariesComponent;
  let fixture: ComponentFixture<ViewCostLibrariesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ViewCostLibrariesComponent, MoreMenuComponent, PrimaryButtonComponent ],
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule, StoreModule.forRoot({})],
      providers: [{ provide: Store }, { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewCostLibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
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

  it('should display more mneu items', () => {
    let library: CostLibraryDto;
    library = {
      name: null,
      id: '123',
      isOnline: false
    };
    component.getMoreItems(library);
    fixture.detectChanges();
    expect(component.moreMenuItems).toBeTruthy();
  });

  it('should update status flag', () => {
    let library: CostLibraryDto;
    library = {
      name: null,
      id: '123',
      isOnline: false
    }
    var cdto = { "id": library.id, "IsOnline": library.isOnline };
    const patch = new JsonPatch();
    patch.replace("isOnline", cdto.IsOnline);
    library.isOnline = true;

    const editCostTypeSpy = spyOn(costLibrariesFacadeStub, 'updateCostLibrary').and.callThrough();
    component.moreClicked('Enable Library Sharing', library);
    fixture.detectChanges();
    expect(editCostTypeSpy).toHaveBeenCalled();
  });

  it('should close the popup while cancel button clicks', () =>{
    component.hideDeletePopup();
    fixture.detectChanges();
    const helper = new TestHelper(fixture.debugElement);
    const costLibraryEle = helper.getElementById("'cantDeleteModal' +library.id") as HTMLInputElement;
    expect(costLibraryEle).toBeTruthy;
  })

  it('should display the delete key popup', () =>{
    let library: CostLibraryDto;
    library = {
      name: 'abc',
      id: '123',
      isOnline: false
    }
    component.showDeletePopup(library);
    fixture.detectChanges();
    const helper = new TestHelper(fixture.debugElement);
    const costCategoryEle = helper.getElementById("'cantDeleteModal' +library.id") as HTMLInputElement;
    expect(costCategoryEle).toBeTruthy;
  })

  it('delete button should be enabled when text equals to "delete"', ()=>{
    component.value = 'delete';
    component.deleteButtonDisabled;
    fixture.detectChanges();
    expect(component.deleteButtonDisabled).toBe(false);
  })

  it('delete button should be diabled when text not equals to "delete"', ()=>{
    component.value! == 'delete';
    component.deleteButtonDisabled;
    fixture.detectChanges();
    expect(component.deleteButtonDisabled).toBeTruthy();
  })

  it('delete button should be diabled when text not equals to "delete"', ()=>{
    component.value! == 'delete';
    let library: CostLibraryDto;
    library = {
      name: 'abc',
      id: '123',
      isOnline: false
    }
    component.deleteCostLibrary(library);
    fixture.detectChanges();
    expect(library).toBeFalsy;
  })

});
