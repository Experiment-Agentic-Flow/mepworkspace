import { async, ComponentFixture, TestBed } from '@angular/core/testing';
// ActivatedRoute needs it
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from '@angular/material';
import { TwineCommonModule } from "../../common/twine-common.module";
import { TestHelper } from "../../../test/TestHelper"

import { CostLibraryComponent } from './cost-library.component';
import { IconButtonComponent } from '../../common/buttons/IconButtonComponent';
import { PrimaryButtonComponent } from '../../common/buttons/PrimaryButtonComponent';
import { ItemsContainerComponent } from '../../components/costlibraries/ItemsContainer/ItemsContainerComponent';

xdescribe(CostLibraryComponent.name, () => {
  let component: CostLibraryComponent;
  let fixture: ComponentFixture<CostLibraryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule],
      declarations: [CostLibraryComponent, IconButtonComponent, PrimaryButtonComponent, ItemsContainerComponent]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);

    // Must have buttons
    helper.mustHaveIds(["add-itemButton", "settingsButton", "gridonButton", "filterButton"]);
    // Auto test will cover adding item
  });
});
