import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule, MatIcon } from '@angular/material/icon';

//TODO: Import should start with @hcworkspace/ecui/

import { Store, StoreModule } from '@ngrx/store';
import { ActivatedRoute, ActivatedRouteSnapshot, Router } from '@angular/router';
import { CostLibrariesFacade, SystemwbsesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibrariesComponent } from './costlibraries.component';
import { ViewCostLibrariesComponent } from '../viewcostlibraries/viewcostlibraries.component';
import { ItemsContainerComponent } from '../../items/ItemsContainer/ItemsContainerComponent';
import { ItemRowContainerComponent } from '../../items/ItemRowContainer/ItemRowContainerComponent';
//TODO: Import should start with @hcworkspace/ecui/
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { costLibrariesFacadeStub, systemWbsesFacadeStub } from '../viewcostlibraries/viewcostlibraries.component.spec';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { MockMatIconComponent, TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import {
  ItemFormItemRowComponent,
  ItemFormGrandRowComponent,
  ItemFormCostRowComponent,
} from '@hcworkspace/ecui/shared/components';
import { WbsRowComponent } from 'libs/ecui/ui-common/src/lib/components/wbs-row/wbs-row';

describe(CostLibrariesComponent.name, () => {
  let component: CostLibrariesComponent;
  let fixture: ComponentFixture<CostLibrariesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [
        CostLibrariesComponent,
        ViewCostLibrariesComponent,
        WbsRowComponent,
        ItemsContainerComponent,
        ItemRowContainerComponent,
        ItemFormItemRowComponent,
        ItemFormGrandRowComponent,
        ItemFormCostRowComponent,
      ],
      imports: [
        RouterTestingModule.withRoutes([{ path: 'libraries/costs/create', component: CostLibrariesComponent }]),
        MatIconModule,
        UiCommonModule,
        FormsModule,
        BrowserModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({}),
      ],
      providers: [
        { provide: Store },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
      ],
    })
      .overrideModule(MatIconModule, {
        remove: {
          declarations: [MatIcon],
          exports: [MatIcon],
        },
        add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent],
        },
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

    const elementBsDropdown = helper.getElementById('new-library-button');
    //expect(elementBsDropdown.textContent).toContain(component.menuItems[0].text);
    //expect(elementBsDropdown.textContent).toContain(component.menuItems[1].text);
    // TODO: Expectation
    // expect(elementBsDropdown.textContent).toContain(component.getElementText('libraries.costLibraries.addButton'));
  });

  it('should do action on buttonClick', () => {
    const buttonclick = `/libraries/costs/create`;
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const spy = spyOn(router, 'navigate');
    component.btnClick();
    expect(spy).toHaveBeenCalledWith([buttonclick]);
  });

  it('should emit loader status for deletion', () => {
    spyOn(component.loaderStatus, 'emit');
    component.setLoaderStatus({ showLoader: true, showAlert: false });
    expect(component.loaderStatus.emit).toHaveBeenCalled();
    expect(component.showAlert).toBeFalsy();
  });

  it('should do action on newCostLibraryFromScratch', () => {
    const buttonclick = `/libraries/costs/create`;
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const spy = spyOn(router, 'navigate');
    component.newCostLibraryFromScratch();
    expect(spy).toHaveBeenCalledWith([buttonclick]);
  });

  it('should do action on closebuttonClick', () => {
    const translate = TestBed.inject(TranslocoService);
    let comp = new CostLibrariesComponent(undefined, translate, undefined);
    const buttonclick = `/libraries`;
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const spy = spyOn(router, 'navigate');
    
    let route = new ActivatedRoute();
    route.snapshot = new ActivatedRouteSnapshot();
    route.snapshot.queryParams = {isNotFound : 'true', isTimeOut : 'true'};
    comp = new CostLibrariesComponent(router, translate, route);

    component.closeAlert();
    expect(spy).toHaveBeenCalledWith([buttonclick]);
    expect(component.isNotFound).toBeFalsy();
    expect(component.isTimeOut).toBeFalsy();

  });
});
