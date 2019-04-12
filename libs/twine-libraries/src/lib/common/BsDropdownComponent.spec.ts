import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIconRegistry } from "@angular/material"
import { DomSanitizer } from "@angular/platform-browser"
import { WizardSvgIconCollection } from "apps/twineui/src/assets/images/WizardSvgIconCollection"

import { BsDropdownComponent } from "./BsDropdownComponent"

describe(BsDropdownComponent.name, () => {
  let component: BsDropdownComponent;
  let fixture: ComponentFixture<BsDropdownComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [BsDropdownComponent]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    // Fix Error retrieving icon
    WizardSvgIconCollection.register(
      TestBed.get(MatIconRegistry) as MatIconRegistry,
      TestBed.get(DomSanitizer) as DomSanitizer);

    fixture = TestBed.createComponent(BsDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
