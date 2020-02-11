import { ComponentFixture, TestBed, async } from "@angular/core/testing"
import { MatIconModule } from "@angular/material/icon";

import { TabComponent, TabsComponent } from "./TabsComponent"
import { TestHelper } from "../../../test/TestHelper"

describe(TabsComponent.name,
    () => {
        let comp: TabsComponent;
        let fixture: ComponentFixture<TabsComponent>;

        beforeEach(async(() => {
            TestBed.configureTestingModule({
                declarations: [TabComponent, TabsComponent],
                imports: [MatIconModule]
            });
        }));

        beforeEach(() => {
            fixture = TestBed.createComponent(TabsComponent);
            comp = fixture.componentInstance;
            comp.tabWidth = "100px";
            fixture.detectChanges();
        });

        it("should create",
            () => {
                expect(comp).toBeDefined();
                expect(comp.tabs.length).toBe(0);
            });

        it("should create tabs",
            () => {
                let tab1 = new TabComponent(comp);
                tab1.tabTitle = "Tab1";
                tab1.id = "tab1";

                fixture.detectChanges();
                expect(tab1.active).toBeTruthy();
                expect(tab1.disabled).toBeFalsy();

                let tab2 = new TabComponent(comp);
                tab2.tabTitle = "Tab2";
                tab2.disabled = true;
                tab2.id = "tab2";
                comp.selectTab(tab2);

                fixture.detectChanges();
                expect(tab1.active).toBeTruthy();

                let tab3 = new TabComponent(comp);
                tab3.tabTitle = "Tab3";
                tab3.id = "tab3";
                comp.selectTab(tab3);

                fixture.detectChanges();
                expect(tab3.active).toBeTruthy();
                expect(tab1.active).toBeFalsy();
                expect(tab1.disabled).toBeFalsy();

                const helper = new TestHelper(fixture.debugElement);
                // Must have these
                helper.mustHaveIds(["tab1", "tab2", "tab3"]);
            });

        xit("can tab to 2nd tab", ()=>{
            let tab1 = new TabComponent(comp);
            tab1.tabTitle = "Tab1";
            tab1.id = "tab1";

            let tab2 = new TabComponent(comp);
            tab2.tabTitle = "Tab2";
            tab2.id = "tab2";

            comp.selectTab(tab1);
            fixture.detectChanges();

            document.getElementById("tab2").focus();
            fixture.detectChanges();

            expect(tab2.active).toBeTruthy();
        });
    });
