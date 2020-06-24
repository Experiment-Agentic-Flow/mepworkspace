import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ScrollDispatchModule } from '@angular/cdk/scrolling';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from '../../common/twine-common.module';
import { MatIconModule, MatIcon } from '@angular/material/icon';
import { MockMatIconComponent } from '../../../test/TestHelper';
import { Store, StoreModule } from '@ngrx/store';
import { Router } from '@angular/router';

import { TestHelper } from '../../../test/TestHelper';
import { CostLibrariesFacade, SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { costLibrariesFacadeStub, systemWbsesFacadeStub } from '../../components/costlibraries/viewcostlibraries/viewcostlibraries.component.spec';

import { CostLibrariesComponent } from './costlibraries.component';
import { ViewCostLibrariesComponent } from './viewcostlibraries/viewcostlibraries.component';
import { ItemsContainerComponent } from "./ItemsContainer/ItemsContainerComponent"
import { ItemRowContainerComponent } from "./ItemRowContainer/ItemRowContainerComponent"
import { ItemFormItemRowComponent } from "./item-form-item-row/item-form-item-row.component"
import { ItemFormCostRowComponent } from "./item-form-cost-row/item-form-cost-row.component"
import { ItemFormGrandRowComponent } from "./item-form-grand-row/item-form-grand-row.component"
import { WbsRowComponent } from './wbs-row/wbs-row';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe(CostLibrariesComponent.name, () => {
  let component: CostLibrariesComponent;
  let fixture: ComponentFixture<CostLibrariesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        CostLibrariesComponent, ViewCostLibrariesComponent, WbsRowComponent,
        ItemsContainerComponent,
        ItemRowContainerComponent,
        ItemFormItemRowComponent,
        ItemFormGrandRowComponent,
        ItemFormCostRowComponent,
      ],
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule, FormsModule, BrowserModule, TranslocoTestingModule,
        TranslocoLocaleModule.init(), StoreModule.forRoot({}), ScrollDispatchModule],
      providers: [{ provide: Store }, { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
      { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub }]
    })
      .overrideModule(MatIconModule, {
        remove: {
          declarations: [MatIcon],
          exports: [MatIcon]
        },
        add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
        }
      })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostLibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display required section UI items', () => {
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['new-library-button', 'section-title']);

    let elementBsDropdown = helper.getElementById('new-library-button');
    //expect(elementBsDropdown.textContent).toContain(component.menuItems[0].text);
    //expect(elementBsDropdown.textContent).toContain(component.menuItems[1].text);
    // TODO: Expectation
    // expect(elementBsDropdown.textContent).toContain(component.getElementText('libraries.costLibraries.addButton'));
  });

  it('should do action on buttonClick',() => {
    let buttonclick = `/libraries/costs/create`;
    fixture.detectChanges();
    const router = TestBed.get(Router)
    const spy=spyOn(router , 'navigate');
    component.btnClick();
    expect(spy).toHaveBeenCalledWith([buttonclick]);
  })

  xit('should do action on newCostLibraryFromScratch',() => {
    let buttonclick = `/libraries/costs/create`;
    fixture.detectChanges();
    const router = TestBed.get(Router)
    const spy=spyOn(router , 'navigate');
    component.newCostLibraryFromScratch();
    expect(spy).toHaveBeenCalledWith([buttonclick]);
  })
});
