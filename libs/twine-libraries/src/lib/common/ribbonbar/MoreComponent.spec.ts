import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';
import { TwineCommonModule } from "../../common/twine-common.module";
import { TestHelper } from "../../../test/TestHelper"
import { MoreComponent } from "./MoreComponent";
import { MenuGroup } from './RibbonCommands';

describe(MoreComponent.name, () => {
  let component: MoreComponent;
  let fixture: ComponentFixture<MoreComponent>;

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
    fixture = TestBed.createComponent(MoreComponent);
    component = fixture.componentInstance;
    component.moreGroups.push(new MenuGroup("test"));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(["more", "more-popup"]);
  });
});