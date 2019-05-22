import { async, ComponentFixture, TestBed } from '@angular/core/testing';
// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from '../../common/twine-common.module';
import { MatIconModule, MatIcon } from '@angular/material';
import { MockMatIconComponent } from '../../../test/TestHelper';
import { Store, StoreModule } from '@ngrx/store';

import { CostLibrariesComponent } from './costlibraries.component';
import { ItemRowContainerComponent } from './ItemRowContainer/ItemRowContainerComponent';
import { CreateComponent } from './create/create.component';
import { TestHelper } from '../../../test/TestHelper';
import { ViewCostLibrariesComponent } from './viewcostlibraries/viewcostlibraries.component';
import { CostLibrariesFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { costLibrariesFacadeStub } from '../../components/costlibraries/viewcostlibraries/viewcostlibraries.component.spec';
import { WbsRowComponent } from './wbs-row/wbs-row';

// TODO: Fix breakage by ItemRow
xdescribe(CostLibrariesComponent.name, () => {
  let component: CostLibrariesComponent;
  let fixture: ComponentFixture<CostLibrariesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CostLibrariesComponent, ItemRowContainerComponent, ViewCostLibrariesComponent, WbsRowComponent],
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule, StoreModule.forRoot({})],
      providers: [{ provide: Store }, { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub }]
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
    expect(elementBsDropdown.textContent).toContain(component.menuItems[0].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[1].text);
    expect(elementBsDropdown.textContent).toContain(component.getElementText('Generic_NewLibrary'));
  });
});
