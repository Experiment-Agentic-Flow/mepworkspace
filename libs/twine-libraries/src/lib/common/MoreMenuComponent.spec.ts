import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule } from "@angular/material/icon";

import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { MoreMenuComponent } from "./MoreMenuComponent";

describe(MoreMenuComponent.name, () => {
  let component: MoreMenuComponent;
  let fixture: ComponentFixture<MoreMenuComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule],
      declarations: [MoreMenuComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MoreMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get icon class', () => {
    component.disabled = true;
    component.iconClass;
    expect(component.iconClass).toBe("more-icon-disabled");
  });

});
