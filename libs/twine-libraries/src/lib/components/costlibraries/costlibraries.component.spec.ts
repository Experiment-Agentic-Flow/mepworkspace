import { async, ComponentFixture, TestBed } from '@angular/core/testing';
// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from '../../common/twine-common.module';
import { MatIconModule, MatIcon } from '@angular/material';
import { MockMatIconComponent } from '../../../test/TestHelper';
import { Store } from '@ngrx/store';

import { CostlibrariesComponent } from './costlibraries.component';
import { ItemRowContainerComponent } from './ItemRowContainer/ItemRowContainerComponent';
import { CreateComponent } from './create/create.component';
import { TestHelper } from '../../../test/TestHelper';
import { ViewcostlibrariesComponent } from './viewcostlibraries/viewcostlibraries.component';
import { CostlibrariesFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';

describe(CostlibrariesComponent.name, () => {
  let component: CostlibrariesComponent;
  let fixture: ComponentFixture<CostlibrariesComponent>;

  beforeEach(async(() => {
    const costlibrariesFacadeStub = <any>{
      get getAllCostLibraries() {
        return of([]);
      },
      loadAllCostLibraries() {}
    };

    TestBed.configureTestingModule({
      declarations: [CostlibrariesComponent, ItemRowContainerComponent, ViewcostlibrariesComponent],
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule],
      providers: [{ provide: Store }, { provide: CostlibrariesFacade, useFactory: () => costlibrariesFacadeStub }]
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
    fixture = TestBed.createComponent(CostlibrariesComponent);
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
