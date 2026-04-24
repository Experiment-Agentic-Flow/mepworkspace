import { RouterModule } from "@angular/router";
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from "@angular/core/testing"
import { TestHelper } from '../../test-helper';
import { SnackbarEntryMessageType, SnackbarEntryActionType } from "./snackbar-entry"
import { SnackbarComponent } from "./snackbar.component"
import { TranslocoTestingModule } from "@jsverse/transloco";
import { TranslocoLocaleModule } from "@jsverse/transloco-locale";
import { APP_BASE_HREF } from '@angular/common';
import { SnackbarColors } from "./snackbar.service";


describe(SnackbarComponent.name, () => {
    let comp: SnackbarComponent;
    let fixture: ComponentFixture<SnackbarComponent>;
    
    beforeEach(async() => {
      await TestBed.configureTestingModule({
            imports: [
              SnackbarComponent,
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                   defaultLang: 'en',
                }
              }),
              TranslocoLocaleModule, RouterModule.forRoot([])
            ],
            providers: [
                {provide: APP_BASE_HREF, useValue: '/'},
                provideZoneChangeDetection()
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(SnackbarComponent);
        comp = fixture.componentInstance;
        fixture.detectChanges();
    });

    describe('component creation', () => {
        it('should create', () => { // COVERAGE_ONLY
            expect(comp).toBeDefined();
            expect(comp.service).toBeDefined();
        });
    });

    // Tests that exercise rendering and service interactions that don't map to a single component method
    describe('general', () => {
        it('should show snackbar with empty data', () => {
            showEmptyData("caller", "A", SnackbarEntryMessageType.Success, SnackbarEntryActionType.Retry);
            fixture.detectChanges();

            const helper = new TestHelper(fixture.debugElement);
            let elem = helper.getById("snackbar-text");
            expect(elem.innerHTML.trim()).toBe(comp.service.entry.message);

            elem = helper.getById("snackbar-btn-txt");
            expect(elem.innerHTML).toContain("retry");

            showEmptyData("caller", "B", SnackbarEntryMessageType.Warning, SnackbarEntryActionType.Undo);
            fixture.detectChanges();
            expect(comp.service.backGroundColor).toBe(SnackbarColors.warning);

            showEmptyData("caller", "B", SnackbarEntryMessageType.Error, SnackbarEntryActionType.Undo);
            fixture.detectChanges();
            expect(comp.service.backGroundColor).toBe(SnackbarColors.error);

            elem = helper.getById("snackbar-btn-txt");
            expect(elem.innerHTML).toContain("undo");
        });

        it('should return false for undo and retry when no entry exists', () => {
            expect(comp.actionTypeIsUndo).toBeFalsy();
            expect(comp.actionTypeIsRetry).toBeFalsy();
            showEmptyData("caller", "B", SnackbarEntryMessageType.Success, SnackbarEntryActionType.Undo);
        });
    });

    describe('invokeAction', () => {
        it('invoke Action should call service',()=>{
            const spy = jest.spyOn(comp.service,'invokeAction');
            comp.invokeAction();
            expect(spy).toHaveBeenCalled();
        });
    });

    function showEmptyData(caller: string, message: string, messageType: SnackbarEntryMessageType, actionType: SnackbarEntryActionType) {
        comp.service.show(caller, messageType, message, actionType, data => { }, {});
    }

    afterAll(() => {
        TestBed.resetTestingModule();
      });
});
