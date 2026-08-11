import { Component, ViewChild, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabComponent, TabsComponent } from './tabs.component';
import { TestHelper } from '../../test-helper';
import { KeyboardEventKey } from '../common/keyboard';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';

describe(TabsComponent.name, () => {
  let comp: TabsComponent;
  let fixture: ComponentFixture<TabsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabComponent, TabsComponent, UtilsCommonModule],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(TabsComponent);
    comp = fixture.componentInstance;
    comp.tabWidth = '100px';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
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

    it('should activate selected tab and deactivate others when tab is not disabled', () => {
      const tab1 = new TabComponent(comp);
      tab1.tabTitle = 'Tab1';
      tab1.id = 'tab1';
      const tab3 = new TabComponent(comp);
      tab3.tabTitle = 'Tab3';
      tab3.id = 'tab3';

      comp.selectTab(tab3);
      fixture.detectChanges();

      expect(tab3.active).toBeTruthy();
      expect(tab1.active).toBeFalsy();
    });

    it('should not change active tab and leave first tab active when selecting a disabled tab', () => {
      const tab1 = new TabComponent(comp);
      tab1.tabTitle = 'Tab1';
      tab1.id = 'tab1';
      const tab2 = new TabComponent(comp);
      tab2.tabTitle = 'Tab2';
      tab2.disabled = true;
      tab2.id = 'tab2';

      comp.selectTab(tab2);
      fixture.detectChanges();

      expect(tab1.active).toBeTruthy();
      expect(tab2.active).toBeFalsy();
    });
  });

  describe('addTab', () => {
    it('should activate first added tab and register it when tab is added', () => {
      const tab1 = new TabComponent(comp);
      tab1.tabTitle = 'Tab1';
      tab1.id = 'tab1';
      fixture.detectChanges();

      expect(tab1.active).toBeTruthy();
      expect(tab1.disabled).toBeFalsy();
      expect(comp.tabs.length).toBe(1);
    });

    it('should render all registered tabs in the DOM when multiple tabs are added', () => {
      const tab1 = new TabComponent(comp);
      tab1.tabTitle = 'Tab1';
      tab1.id = 'tab1';
      const tab2 = new TabComponent(comp);
      tab2.tabTitle = 'Tab2';
      tab2.disabled = true;
      tab2.id = 'tab2';
      const tab3 = new TabComponent(comp);
      tab3.tabTitle = 'Tab3';
      tab3.id = 'tab3';
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds(['tab1', 'tab2', 'tab3'])).toEqual([]);
    });
  });

  describe('width', () => {
    it('should calculate width based on tab count when tabWidth is not set', () => {
      comp.tabWidth = undefined;
      expect(comp.width).toEqual('calc(100%/0)');
    });

    it('should return configured tabWidth when tabWidth is set', () => {
      comp.tabWidth = '10px';
      expect(comp.width).toEqual('10px');
    });
  });

  describe('reselectTab', () => {
    it('should reselect first tab and deactivate current when reselectTab is set to true', () => {
      const tab1 = new TabComponent(comp);
      tab1.tabTitle = 'Tab1';
      tab1.id = 'tab1';
      const tab3 = new TabComponent(comp);
      tab3.tabTitle = 'Tab3';
      tab3.id = 'tab3';
      comp.selectTab(tab3);
      expect(tab3.active).toBeTruthy();

      comp.reselectTab = true;

      expect(tab1.active).toBeTruthy();
      expect(tab3.active).toBeFalsy();
    });

    it('should not change active tab when reselectTab is set to false', () => {
      const tab1 = new TabComponent(comp);
      tab1.tabTitle = 'Tab1';
      tab1.id = 'tab1';
      const tab3 = new TabComponent(comp);
      tab3.tabTitle = 'Tab3';
      tab3.id = 'tab3';
      comp.selectTab(tab3);

      comp.reselectTab = false;

      expect(tab3.active).toBeTruthy();
      expect(tab1.active).toBeFalsy();
    });
  });

  describe('forceTabActive', () => {
    it('should activate tab at the given index and deactivate current when index is valid', () => {
      const tab1 = new TabComponent(comp);
      tab1.tabTitle = 'Tab1';
      tab1.id = 'tab1';
      const tab3 = new TabComponent(comp);
      tab3.tabTitle = 'Tab3';
      tab3.id = 'tab3';

      comp.forceTabActive = 1;

      expect(tab3.active).toBeTruthy();
      expect(tab1.active).toBeFalsy();
    });

    it('should not change active tab when forceTabActive index is out of range', () => {
      const tab1 = new TabComponent(comp);
      tab1.tabTitle = 'Tab1';
      tab1.id = 'tab1';

      comp.forceTabActive = 5;

      expect(tab1.active).toBeTruthy();
    });

    it('should not change active tab when forceTabActive targets a disabled tab', () => {
      const tab1 = new TabComponent(comp);
      tab1.tabTitle = 'Tab1';
      tab1.id = 'tab1';
      const tab2 = new TabComponent(comp);
      tab2.tabTitle = 'Tab2';
      tab2.disabled = true;
      tab2.id = 'tab2';

      comp.forceTabActive = 1;

      expect(tab1.active).toBeTruthy();
      expect(tab2.active).toBeFalsy();
    });
  });

  describe('onKeyDownTab', () => {
    it('should navigate to next non-disabled tab when ArrowRight key is pressed', () => {
      const tab1 = new TabComponent(comp);
      tab1.tabTitle = 'Tab1';
      tab1.id = 'tab1';
      const tab2 = new TabComponent(comp);
      tab2.tabTitle = 'Tab2';
      tab2.disabled = true;
      tab2.id = 'tab2';
      const tab3 = new TabComponent(comp);
      tab3.tabTitle = 'Tab3';
      tab3.id = 'tab3';
      fixture.detectChanges();

      comp.onKeyDownTab({ key: KeyboardEventKey.ArrowRight } as KeyboardEvent);

      expect(document.activeElement.id).toBe('tab3');
    });

    it('should navigate to previous non-disabled tab when ArrowLeft key is pressed', () => {
      const tab1 = new TabComponent(comp);
      tab1.tabTitle = 'Tab1';
      tab1.id = 'tab1';
      const tab2 = new TabComponent(comp);
      tab2.tabTitle = 'Tab2';
      tab2.id = 'tab2';
      const tab3 = new TabComponent(comp);
      tab3.tabTitle = 'Tab3';
      tab3.id = 'tab3';
      fixture.detectChanges();
      comp.selectTab(tab3);

      comp.onKeyDownTab({ key: KeyboardEventKey.ArrowLeft } as KeyboardEvent);

      expect(document.activeElement.id).toBe('tab2');
    });

    it('should wrap to last tab when ArrowLeft key is pressed on the first tab', () => {
      const tab1 = new TabComponent(comp);
      tab1.tabTitle = 'Tab1';
      tab1.id = 'tab1';
      const tab3 = new TabComponent(comp);
      tab3.tabTitle = 'Tab3';
      tab3.id = 'tab3';
      fixture.detectChanges();

      comp.onKeyDownTab({ key: KeyboardEventKey.ArrowLeft } as KeyboardEvent);

      expect(document.activeElement.id).toBe('tab3');
    });

    it('should wrap to first tab when ArrowRight key is pressed on the last tab', () => {
      const tab1 = new TabComponent(comp);
      tab1.tabTitle = 'Tab1';
      tab1.id = 'tab1';
      const tab3 = new TabComponent(comp);
      tab3.tabTitle = 'Tab3';
      tab3.id = 'tab3';
      fixture.detectChanges();
      comp.selectTab(tab3);

      comp.onKeyDownTab({ key: KeyboardEventKey.ArrowRight } as KeyboardEvent);

      expect(document.activeElement.id).toBe('tab1');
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
        <input type="text" id="input1" />
        <input type="text" id="input2" />
      </twn-tab>
    </twn-tabs>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TabsComponent, TabComponent],
})
class TestTabsComponent {
  @ViewChild(TabsComponent) tabsComp: TabsComponent;
}

describe(TestTabsComponent.name, () => {
  let comp: TestTabsComponent;
  let fixture: ComponentFixture<TestTabsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestTabsComponent, TabComponent, TabsComponent, UtilsCommonModule],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(TestTabsComponent);
    comp = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('onKeyDownTab', () => {
    it('should focus first focusable input in active tab when Tab key is pressed without shift', () => {
      const kbe = { key: KeyboardEventKey.Tab, preventDefault: () => {}, shiftKey: false } as KeyboardEvent;
      comp.tabsComp.onKeyDownTab(kbe);
      fixture.detectChanges();
      expect(document.activeElement.id).toBe('input1');
    });

    it('should focus last focusable input in active tab when Shift+Tab key is pressed', () => {
      const kbe = { key: KeyboardEventKey.Tab, preventDefault: () => {}, shiftKey: true } as KeyboardEvent;
      comp.tabsComp.onKeyDownTab(kbe);
      fixture.detectChanges();
      expect(document.activeElement.id).toBe('input2');
    });
  });
});
