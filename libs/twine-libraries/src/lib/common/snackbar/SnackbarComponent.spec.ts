import { RouterModule } from "@angular/router";
import { ComponentFixture, TestBed, async } from "@angular/core/testing"
import { TestHelper } from "../../../test/TestHelper"
import { SnackbarEntryMessageType, SnackbarEntryActionType } from "./SnackbarEntry"
import { SnackbarComponent } from "./SnackbarComponent"
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";

xdescribe(SnackbarComponent.name, () => {
    let comp: SnackbarComponent;
    let fixture: ComponentFixture<SnackbarComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), RouterModule.forRoot([])],
            declarations: [SnackbarComponent]
        });
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(SnackbarComponent);
        comp = fixture.componentInstance;
        fixture.detectChanges();
    });

    it("should create", ()=>{
        expect(comp).toBeDefined();
        expect(comp.service).toBeDefined();
    });

    it("should show", ()=>{
        showEmptyData("caller", "A", SnackbarEntryMessageType.Success, SnackbarEntryActionType.Retry);
        fixture.detectChanges();

        let helper = new TestHelper(fixture.debugElement);
        let elem = helper.getById("snackbar-text");
        expect(elem.innerText).toBe(comp.service.entry.message);

        elem = helper.getById("snackbar-btn-txt");
        expect(elem.innerText).toContain("retry");

        showEmptyData("caller", "B", SnackbarEntryMessageType.Success, SnackbarEntryActionType.Undo);
        fixture.detectChanges();

        elem = helper.getById("snackbar-btn-txt");
        expect(elem.innerText).toContain("undo");
    });

    function showEmptyData(caller: string, message: string, messageType: SnackbarEntryMessageType, actionType: SnackbarEntryActionType) {
        comp.service.show(caller, messageType, message, actionType, data => { }, {});
    }
});
