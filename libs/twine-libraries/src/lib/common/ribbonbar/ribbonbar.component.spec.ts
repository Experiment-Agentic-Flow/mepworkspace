import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';
import { TwineCommonModule } from "../../common/twine-common.module";
import { TestHelper } from "../../../test/TestHelper"

import { RibbonBarComponent } from "./ribbonbar.component";

describe(RibbonBarComponent.name, () => {
  let component: RibbonBarComponent;
  let fixture: ComponentFixture<RibbonBarComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [MatIconModule, TwineCommonModule],
      // Don't declare TwineCommonModule's components here
      declarations: [
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RibbonBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(["ribbonbar", "toolbar"]);
  });
});