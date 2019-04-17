import { async, ComponentFixture, TestBed } from '@angular/core/testing';
// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from "../../common/twine-common.module";
import { MatIconModule, MatIcon } from "@angular/material"
import { MockMatIconComponent } from "../../../test/TestHelper"
import { Store } from '@ngrx/store';

import { CostlibrariesComponent } from './costlibraries.component';
import { ItemRowContainerComponent } from './ItemRowContainer/ItemRowContainerComponent';
import { ViewcostlibrariesComponent } from '../../viewcostlibraries/viewcostlibraries.component';
import { CreateComponent } from './create/create.component';
import { TestHelper } from '../../../test/TestHelper';

describe(CostlibrariesComponent.name, () => {
  let component: CostlibrariesComponent;
  let fixture: ComponentFixture<CostlibrariesComponent>;

  beforeEach(async(() => {

    const createComponentStub = <any>{}

    TestBed.configureTestingModule({
      declarations: [ CostlibrariesComponent, ItemRowContainerComponent, ViewcostlibrariesComponent ],
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule],
      providers: [{provide: Store},
        {provide: CreateComponent, useFactory: () => createComponentStub}]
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

  it("should display required section UI items", () => {
            const helper = new TestHelper(fixture.debugElement);
            helper.mustHaveIds(["libraries-title", "section-title"]);
    
            let elementBsDropdown = helper.getElementById("new-library-button");
            expect(elementBsDropdown.textContent).toContain(component.menuItems[0].text);
            expect(elementBsDropdown.textContent).toContain(component.menuItems[1].text);
            expect(elementBsDropdown.textContent).toContain(component.getElementText("Generic_NewLibrary"));
        });

});
