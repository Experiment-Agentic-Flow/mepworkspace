import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { EstimateWbsItemContainerComponent } from './estimate-wbs-item-container.component';
import { EstimateWbsItemRowComponent } from '../estimate-wbs-item-row/estimate-wbs-item-row.component';
import { BrowserListWbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

describe('EstimateWbsItemContainerComponent', () => {
  let component: EstimateWbsItemContainerComponent;
  let fixture: ComponentFixture<EstimateWbsItemContainerComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [EstimateWbsItemContainerComponent, EstimateWbsItemRowComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateWbsItemContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('wbsItemChildClicked', () => {
    it('should emit wbsItemClicked when a child is clicked', () => {
      const spy = spyOn(component.wbsItemClicked, 'emit');

      component.wbsItemChildClicked(new BrowserListWbsItem());
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('wbsItemChildDoubleClicked', () => {
    it('should emit wbsItemDoubleClicked when a child is double clicked', () => {
      const spy = spyOn(component.wbsItemDoubleClicked, 'emit');

      component.wbsItemChildDoubleClicked(new BrowserListWbsItem());
      expect(spy).toHaveBeenCalled();
    });
  });
});
