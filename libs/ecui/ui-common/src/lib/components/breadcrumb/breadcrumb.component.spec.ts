import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TestHelper } from '../../test-helper';
import { BreadcrumbComponent } from './breadcrumb.component';
import { BreadcrumbItem } from './breadcrumb-item';
import { Router } from '@angular/router';
import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';

describe('BreadcrumbComponent', () => {
  let component: BreadcrumbComponent;
  let fixture: ComponentFixture<BreadcrumbComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [BreadcrumbComponent, RouterTestingModule, UtilsCommonModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BreadcrumbComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('items', () => {
    it('should create items', () => {
      component.items = [BreadcrumbItem.createRouteItem('Item1', 'URL1'), BreadcrumbItem.createClickItem('Item2', 'URL2'), BreadcrumbItem.createLabelItem('Item3')];
      component.item0TextOverride = "Changed";
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      // Must have these
      expect(helper.mustHaveIds(["bcrumb0", "bcrumb1", "bcrumb2"]) ).toEqual([]);

      let elem = helper.getById("bcrumb0");
      expect(elem.textContent).toBe(" Changed ");

      elem = helper.getById("bcrumb1");
      expect(elem.textContent).toBe(" Item2 ");

      elem = helper.getById("bcrumb2");
      expect(elem.textContent).toBe("Item3");

      expect(component.items.last().isItalic).toBe(false);
    });
  });

  describe('navigateTo', () => {
    it('should navigate to the given url', () => {
      component.items = [BreadcrumbItem.createRouteItem('Item1', 'URL1'), BreadcrumbItem.createRouteItem('Item2', 'URL2'), BreadcrumbItem.createLabelItem('Item3')];
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      component.navigateTo(component.items[1]);
      component.navigateTo(component.items[0]);

      component.itemClicked = new EventEmitter();
      const item = BreadcrumbItem.createLabelItem('Item4')
      component.navigateTo(item);

      item.clickEventArg = true;
      component.items.push(item);
      component.navigateTo(item);

      expect(routerSpy).toHaveBeenCalledWith(['URL1']);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});

describe('BreadcrumbItem', () => {
  describe('createItalicLabelItem', () => {
    it('should create italic items', () => {
      const bc = BreadcrumbItem.createItalicLabelItem('Italic Test');

      expect(bc.isLabelItem).toBe(true);
      expect(bc.isItalic).toBe(true);
    });
  });
});

