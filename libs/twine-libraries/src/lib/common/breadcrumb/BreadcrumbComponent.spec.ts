import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { TestHelper } from "../../../test/TestHelper"
import { BreadcrumbComponent } from "./BreadcrumbComponent"
import { Router } from "@angular/router";

describe(BreadcrumbComponent.name, () => {
  let component: BreadcrumbComponent;
  let fixture: ComponentFixture<BreadcrumbComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [BreadcrumbComponent]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreadcrumbComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should create items', () => {
    component.items = [["Item1", "URL1"], ["Item2", "URL2"], ["Item3", ""]];
    component.item0TextOverride = "Changed";
    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    helper.mustHaveIds(["bcrumb0", "bcrumb1", "bcrumb2"]);

    let elem = helper.getById("bcrumb0");
    expect(elem.innerText).toBe("CHANGED");

    elem = helper.getById("bcrumb1");
    expect(elem.innerText).toBe("ITEM2");

    elem = helper.getById("bcrumb2");
    expect(elem.innerText).toBe("ITEM3");
  });
  it('should navigate to the given url', () => {
    component.items = [["Item1", "URL1"], ["Item2", "URL2"], ["Item3", ""]];
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.navigateTo(component.items[1]);
    expect(routerSpy).toHaveBeenCalledWith(['URL2']);
  });

  it('should navigate to url with keyboard actions', () => {
    component.items = [["Item1", "URL1"], ["Item2", "URL2"], ["Item3", ""]];
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.onTabKey(({ keyCode: 13 } as KeyboardEvent),component.items[1]);
    expect(routerSpy).toHaveBeenCalledWith(['URL2']);

    component.onTabKey(({ keyCode: 32 } as KeyboardEvent),component.items[0]);
    fixture.detectChanges()
    expect(routerSpy).toHaveBeenCalledWith(['URL1']);

    const spy = spyOn(component, 'navigateTo');
    component.onTabKey(({ keyCode: 27 } as KeyboardEvent),component.items[0]);
    fixture.detectChanges()
    expect(spy).not.toHaveBeenCalled();
  });
});
