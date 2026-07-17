import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TestHelper } from '../../test-helper';
import { BreadcrumbComponent } from './breadcrumb.component';
import { BreadcrumbItem } from './breadcrumb-item';
import { Router } from '@angular/router';
import { provideZoneChangeDetection } from '@angular/core';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';

describe('BreadcrumbComponent', () => {
  let component: BreadcrumbComponent;
  let fixture: ComponentFixture<BreadcrumbComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [BreadcrumbComponent, RouterTestingModule, UtilsCommonModule],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BreadcrumbComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('items rendering', () => {
    it('should render items with correct text when items and item0TextOverride are set', () => {
      component.items = [
        BreadcrumbItem.createRouteItem('Item1', 'URL1'),
        BreadcrumbItem.createClickItem('Item2', 'URL2'),
        BreadcrumbItem.createLabelItem('Item3'),
      ];
      component.item0TextOverride = 'Changed';
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds(['bcrumb0', 'bcrumb1', 'bcrumb2'])).toEqual([]);

      expect(helper.getById('bcrumb0').textContent).toBe(' Changed ');
      expect(helper.getById('bcrumb1').textContent).toBe(' Item2 ');
      expect(helper.getById('bcrumb2').textContent).toBe('Item3');
      expect(component.items.last().isItalic).toBe(false);

      // route and click items render as anchor tags; label items render as spans
      expect(helper.getById('bcrumb0').tagName).toBe('A');
      expect(helper.getById('bcrumb1').tagName).toBe('A');
      expect(helper.getById('bcrumb2').tagName).toBe('SPAN');

      // titles reflect the original labels, not the override
      expect(helper.getById('bcrumb0').title).toBe('Item1');
      expect(helper.getById('bcrumb1').title).toBe('Item2');
      expect(helper.getById('bcrumb2').title).toBe('Item3');
    });
  });

  describe('navigateTo', () => {
    it('should navigate to the route when item is a route item', () => {
      component.items = [
        BreadcrumbItem.createRouteItem('Item1', 'URL1'),
        BreadcrumbItem.createRouteItem('Item2', 'URL2'),
        BreadcrumbItem.createLabelItem('Item3'),
      ];
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      component.navigateTo(component.items[0]);

      expect(routerSpy).toHaveBeenCalledWith(['URL1']);
      expect(routerSpy).toHaveBeenCalledTimes(1);
      // navigating to item0 should remove all subsequent items
      expect(component.items).toHaveLength(1);
      expect(component.items[0].label).toBe('Item1');
    });

    it('should emit itemClicked with the clickEventArg when item is a click item', () => {
      const clickItem = BreadcrumbItem.createClickItem('ClickItem', 'someArg');
      component.items = [clickItem];
      const emitSpy = jest.spyOn(component.itemClicked, 'emit');

      component.navigateTo(clickItem);

      expect(emitSpy).toHaveBeenCalledWith('someArg');
      expect(emitSpy).toHaveBeenCalledTimes(1);
      // clicking the only item should leave it in place (no subsequent items to remove)
      expect(component.items).toHaveLength(1);
      expect(component.items[0]).toBe(clickItem);
    });

    it('should remove all subsequent items when navigating to an item', () => {
      const item0 = BreadcrumbItem.createRouteItem('Item1', 'URL1');
      const item1 = BreadcrumbItem.createRouteItem('Item2', 'URL2');
      const item2 = BreadcrumbItem.createLabelItem('Item3');
      component.items = [item0, item1, item2];
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      component.navigateTo(item1);

      expect(component.items).toHaveLength(2);
      expect(component.items[0]).toBe(item0);
      expect(component.items[1]).toBe(item1);
      // navigation to the selected route item should have been triggered
      expect(routerSpy).toHaveBeenCalledWith(['URL2']);
    });

    it('should not navigate or emit when item is a label item', () => {
      const labelItem = BreadcrumbItem.createLabelItem('Label');
      component.items = [labelItem];
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const emitSpy = jest.spyOn(component.itemClicked, 'emit');

      component.navigateTo(labelItem);

      expect(routerSpy).not.toHaveBeenCalled();
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});

describe('BreadcrumbItem', () => {
  describe('createItalicLabelItem', () => {
    it('should create a label item with isItalic set to true when createItalicLabelItem is called', () => {
      const bc = BreadcrumbItem.createItalicLabelItem('Italic Test');

      expect(bc.label).toBe('Italic Test');
      expect(bc.isLabelItem).toBe(true);
      expect(bc.isItalic).toBe(true);
      expect(bc.isClickItem).toBe(false);
      expect(bc.isRouteItem).toBe(false);
    });
  });
});
