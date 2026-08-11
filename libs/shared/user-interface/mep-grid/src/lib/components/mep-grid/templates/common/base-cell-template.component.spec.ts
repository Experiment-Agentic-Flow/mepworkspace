import { Component, Input, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { waitForAsync, TestBed } from '@angular/core/testing';
import { MEPExtensionMethods } from '../../extensions/extension-methods';
import { BaseCellTemplateComponent } from './base-cell-template.component';

@Component({
  selector: 'mock-cell-template',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class MockCellTemplate extends BaseCellTemplateComponent {
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

describe('MEPGridComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [MockCellTemplate],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  }));

  describe('isCellManuallyChanged', () => {
    it('should return cell manually changed status', () => {
      const fixture = TestBed.createComponent(MockCellTemplate);
      const component = fixture.componentInstance;
      component.extensionMethods = {
        isCellManuallyChanged() {
          return true;
        },
      };

      expect(component.isCellManuallyChanged(<any>{})).toBeTruthy();
    });

    it('should return cell manually changed status as false if extension methods not defined', () => {
      const fixture = TestBed.createComponent(MockCellTemplate);
      const component = fixture.componentInstance;
      expect(component.isCellManuallyChanged(<any>{})).toBeFalsy();
    });
  });

  describe('showCellNotification', () => {
    it('should provide notification option to show in grid cell', () => {
      const fixture = TestBed.createComponent(MockCellTemplate);
      const component = fixture.componentInstance;
      component.extensionMethods = {
        showCellNotification: () => <any>{ visible: true },
      };

      expect(component.showCellNotification(<any>{})).toEqual(<any>{ visible: true });
    });

    it('should return notification option as undefined if there is no extension method', () => {
      const fixture = TestBed.createComponent(MockCellTemplate);
      const component = fixture.componentInstance;
      expect(component.showCellNotification(<any>{})).toBeUndefined();
    });
  });

  describe('loadCellLookupData', () => {
    it('should return loadCellLookupData as undefined if there is no extension method', () => {
      const fixture = TestBed.createComponent(MockCellTemplate);
      const component = fixture.componentInstance;
      expect(component.loadCellLookupData(<any>{})).toBeUndefined();
    });

    it('should call loadCellLookupData when extension method exists', () => {
      const expectedLookupResult = { id: 1 } as any;

      const fixture = TestBed.createComponent(MockCellTemplate);
      const component = fixture.componentInstance;
      component.extensionMethods = {
        loadCellLookupData: () => expectedLookupResult,
      };
      var result = component.loadCellLookupData(<any>{});
      expect(result).toEqual(expectedLookupResult);
    });
  });
});
