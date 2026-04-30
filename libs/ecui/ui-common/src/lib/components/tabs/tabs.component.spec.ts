import { Component, ViewChild, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabComponent, TabsComponent } from './tabs.component';
import { TestHelper } from '../../test-helper';
import { KeyboardEventKey } from '../common/keyboard';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';

describe(TabsComponent.name, () => {
  let comp: TabsComponent;
  let fixture: ComponentFixture<TabsComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [TabComponent, TabsComponent, UtilsCommonModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabsComponent);
    comp = fixture.componentInstance;
    comp.tabWidth = '100px';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(comp).toBeDefined();
      expect(comp.tabs.length).toBe(0);
    });
  });


  describe('selectTab', () => {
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
  });

  describe('width', () => {
    it('get tab width', () => {
      comp.tabWidth = undefined;
      expect(comp.width).toEqual('calc(100%/0)');

      comp.tabWidth = '10px';
      expect(comp.width).toEqual('10px');
    });
  });

  describe('general', () => {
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
      expect(helper.mustHaveIds(['tab1', 'tab2', 'tab3'])).toEqual([]);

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
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});

@Component({
  selector: 'test-tabs',
  template: `
    <twn-tabs tabWidth="250px" linePadding="2px">
      <twn-tab id="tab1" tabTitle="Tab1" icon="common-cost-types.svg">
        <input type="text" id="input1"/>
        <input type="text" id="input2"/>
      </twn-tab>
    </twn-tabs>
  `,
  imports: [TabsComponent, TabComponent],
})
class TestTabsComponent {
  @ViewChild(TabsComponent) tabsComp: TabsComponent;
};

describe(TestTabsComponent.name, () => {
  let comp: TestTabsComponent;
  let fixture: ComponentFixture<TestTabsComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [TestTabsComponent, TabComponent, TabsComponent, UtilsCommonModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TestTabsComponent);
    comp = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('onKeyDownTab', () => {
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
});
