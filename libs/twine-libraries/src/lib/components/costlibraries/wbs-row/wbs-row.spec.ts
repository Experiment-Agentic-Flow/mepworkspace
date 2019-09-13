import { HttpClientModule } from "@angular/common/http"
import { FormsModule } from "@angular/forms"
import { ComponentFixture, TestBed, async } from "@angular/core/testing"
import { DomSanitizer } from "@angular/platform-browser"
import { MatIconModule, MatIconRegistry } from "@angular/material/icon";

import { TestHelper } from "../../../../test/TestHelper"
import { WizardSvgIconCollection } from "apps/twineui/src/assets/images/WizardSvgIconCollection"

import { TwineCommonModule } from "../../../common/twine-common.module"
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';

import { WbsRowComponent } from "./wbs-row"
import { WbsTypeVM } from "apps/twineui/src/app/viewModel/wbstype";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { WbsVM } from "apps/twineui/src/app/viewModel/wbs";

describe(WbsRowComponent.name, () => {
  let comp: WbsRowComponent;
  let fixture: ComponentFixture<WbsRowComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        WbsRowComponent,
      ],
      imports: [
        FormsModule,
        HttpClientModule,
        MatIconModule,
        TwineCommonModule
      ],
      providers: [
        { provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}
      ]
    });
  }));

  beforeEach(() => {

    // NOTE: This doesn't quite work yet.  The icon collections use webpack inline
    // loader to get the SVG, but that doesn't run in karma so the icons are empty.
    // This results in some logged errors getting an icon by name.  Not sure how
    // to fix, but it doesn't break the test so ignoring it for now.
    //WizardSvgIconCollection.register(
    //    TestBed.get(MatIconRegistry) as MatIconRegistry,
    //    TestBed.get(DomSanitizer) as DomSanitizer);

    fixture = TestBed.createComponent(WbsRowComponent);
    comp = fixture.componentInstance;

    // set up the component's inputs
    comp.library = new LibraryDataVM();

    comp.library.systemWbsTypes = [];
    let wt = new WbsTypeVM();
    wt.id = "1";
    wt.code = "abc";
    wt.name = "abc";
    comp.wbsType = wt;
    comp.library.systemWbsTypes.push(wt);

    comp.library.systemWbses = [];
    let wbs1 = new WbsVM();
    wbs1.id = "1";
    wbs1.code.setInitialValue("007");
    wbs1.name.setInitialValue("James Bond");
    wbs1.wbsType = wt;
    comp.library.systemWbses.push(wbs1);

    let wbs2 = new WbsVM();
    wbs2.id = "2";
    wbs2.code.setInitialValue("00Trump");
    wbs2.name.setInitialValue("Agent Orange");
    wbs2.wbsType = wt;
    comp.library.systemWbses.push(wbs2);

    comp.item = new ItemVM();
    comp.item.wbses = { abc: wbs1 };

    //let wbses = comp.wbses; //force creation of the internal (private) structures

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(comp).toBeTruthy();
  });

  it("should have default UI items", () => {
    const helper = new TestHelper(fixture.debugElement);
    // Uncomment it to see element
    //console.log(fixture.debugElement.nativeElement)
    // Must have these
    helper.mustHaveIds([`flat${comp.id}`, `wbs${comp.wbses[0].wbsType.id}`]);
  });

  it('should display choices in a dropdown', () => {
    const helper = new TestHelper(fixture.debugElement);

    helper.cantHaveIds([`droplist${comp.wbses[0].wbsType.id}`]);

    comp.initDropDown("1");
    fixture.detectChanges();

    helper.mustHaveIds([`droplist${comp.wbses[0].wbsType.id}`]);
  });

  it('should select a choice from the dropdown', () => {
    const helper = new TestHelper(fixture.debugElement);

    comp.expandOrCollapse("1");
    fixture.detectChanges();

    helper.mustHaveIds([`droplist${comp.wbses[0].wbsType.id}`]);

    comp.selectWbs("1", "00Trump Agent Orange");
    fixture.detectChanges();

    helper.cantHaveIds([`droplist${comp.wbses[0].wbsType.id}`]);

    let wbsinput = document.getElementById(`wbs${comp.wbses[0].wbsType.id}`);
    expect(wbsinput).toBeTruthy();
    expect(wbsinput.innerText == "00Trump Agent Orange").toBeTruthy();
    expect(comp.item.wbses["abc"].name.value == "Agent Orange").toBeTruthy();
  });

  it('should unassign a wbs', () => {
    const helper = new TestHelper(fixture.debugElement);

    comp.selectWbs("1", comp.unassignText);
    fixture.detectChanges();

    helper.cantHaveIds([`droplist${comp.wbses[0].wbsType.id}`]);

    let wbsinput = document.getElementById(`wbs${comp.wbses[0].wbsType.id}`);
    expect(wbsinput).toBeTruthy();
    expect(wbsinput.innerText == "").toBeTruthy();
    expect(!comp.item.wbses["abc"] || !comp.item.wbses["abc"].id).toBeTruthy();
  });

  // TODO: More? Hierarchical?
});
