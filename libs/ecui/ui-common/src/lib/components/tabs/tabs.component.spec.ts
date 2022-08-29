import { Component, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MatIcon, MatIconModule } from '@angular/material/icon';

import { TabComponent, TabsComponent } from './tabs.component';
import { MockMatIconComponent, TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';

describe(TabsComponent.name, () => {
  let comp: TabsComponent;
  let fixture: ComponentFixture<TabsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [TabComponent, TabsComponent],
      imports: [MatIconModule]
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
     }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TabsComponent);
    comp = fixture.componentInstance;
    comp.tabWidth = '100px';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(comp).toBeDefined();
    expect(comp.tabs.length).toBe(0);
  });

  it('should create tabs', () => {
    const tab1 = new TabComponent(comp);
    tab1.tabTitle = 'Tab1';
    tab1.id = 'tab1';

    fixture.detectChanges();
    expect(tab1.active).toBeTruthy();
    expect(tab1.disabled).toBeFalsy();

    const tab2 = new TabComponent(comp);
    tab2.tabTitle = 'Tab2';
    tab2.disabled = true;
    tab2.id = 'tab2';
    comp.selectTab(tab2);

    fixture.detectChanges();
    expect(tab1.active).toBeTruthy();

    const tab3 = new TabComponent(comp);
    tab3.tabTitle = 'Tab3';
    tab3.id = 'tab3';
    comp.selectTab(tab3);

    fixture.detectChanges();
    expect(tab3.active).toBeTruthy();
    expect(tab1.active).toBeFalsy();
    expect(tab1.disabled).toBeFalsy();

    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    helper.mustHaveIds(['tab1', 'tab2', 'tab3']);

    comp.reselectTab = false;
    expect(tab3.active).toBeTruthy();

    comp.reselectTab = true;
    expect(tab1.active).toBeTruthy();

    comp.forceTabActive = 5;
    expect(tab1.active).toBeTruthy();

    comp.forceTabActive = 1;
    expect(tab2.active).toBeFalsy();

    let kbe = { key: KeyboardEventKey.ArrowRight} as KeyboardEvent;
    comp.onKeyDownTab(kbe);
    comp.onKeyDownTab(kbe);

    kbe = { key: KeyboardEventKey.ArrowLeft} as KeyboardEvent;
    comp.onKeyDownTab(kbe);
    comp.onKeyDownTab(kbe);
  });

  xit('can tab to 2nd tab', () => {
    const tab1 = new TabComponent(comp);
    tab1.tabTitle = 'Tab1';
    tab1.id = 'tab1';

    const tab2 = new TabComponent(comp);
    tab2.tabTitle = 'Tab2';
    tab2.id = 'tab2';

    comp.selectTab(tab1);
    fixture.detectChanges();

    document.getElementById('tab2').focus();
    fixture.detectChanges();

    expect(tab2.active).toBeTruthy();
  });

  it('get tab width', () => {
    comp.tabWidth = undefined;
    expect(comp.width).toEqual('calc(100%/0)');

    comp.tabWidth = '10px';
    expect(comp.width).toEqual('10px');
  });
  
  afterAll(() => {
    TestBed.resetTestingModule();
  });
});

@Component({
  selector: 'test-tabs',
  template: `
    <twn-tabs tabWidth="250px" linePadding="2px">
      <twn-tab id="tab1" tabTitle="Tab1" icon="common:costtypes">
        <input type="text" id="input1"/>
        <input type="text" id="input2"/>
      </twn-tab>
    </twn-tabs>
  `
})
class TestTabsComponent {
  @ViewChild(TabsComponent) tabsComp: TabsComponent;
};

describe(TestTabsComponent.name, () => {
  let comp: TestTabsComponent;
  let fixture: ComponentFixture<TestTabsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [TestTabsComponent, TabComponent, TabsComponent],
      imports: [MatIconModule]
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TestTabsComponent);
    comp = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should work', () => {
    let kbe = { key: KeyboardEventKey.Tab, preventDefault: ()=>{}, shiftKey: false} as KeyboardEvent;
    comp.tabsComp.onKeyDownTab(kbe);
    fixture.detectChanges();
    expect(document.activeElement.id).toBe('input1');

    kbe = { key: KeyboardEventKey.Tab, preventDefault: ()=>{}, shiftKey: true} as KeyboardEvent;
    comp.tabsComp.onKeyDownTab(kbe);
    fixture.detectChanges();
    expect(document.activeElement.id).toBe('input2');
  });
});