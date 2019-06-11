import { HttpClientModule } from "@angular/common/http"
import { FormsModule } from "@angular/forms"
import { ComponentFixture, TestBed, async } from "@angular/core/testing"
import { DomSanitizer } from "@angular/platform-browser"
import { MatIconModule, MatIconRegistry } from "@angular/material"

import { TestHelper } from "../../../../test/TestHelper"
import { WizardSvgIconCollection } from "apps/twineui/src/assets/images/WizardSvgIconCollection"

import { TwineCommonModule } from "../../../common/twine-common.module"
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';

import { WbsRowComponent } from "./wbs-row"
import { WbsTypeVM } from "apps/twineui/src/app/viewModel/wbstype";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { ItemVM } from "apps/twineui/src/app/viewModel/item";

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
    WizardSvgIconCollection.register(
        TestBed.get(MatIconRegistry) as MatIconRegistry,
        TestBed.get(DomSanitizer) as DomSanitizer);

    fixture = TestBed.createComponent(WbsRowComponent);
    comp = fixture.componentInstance;

    // Have to set up these inputs
    comp.library = new LibraryDataVM();
    comp.library.systemWbsTypes = [];
    comp.item = new ItemVM();
    comp.item.wbses = {};
    comp.wbsType = new WbsTypeVM();
    comp.wbsType.id = "1";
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
    helper.mustHaveIds([`flatwbsType${comp.wbsType.id}`]);
  });

  // TODO: More?
});
