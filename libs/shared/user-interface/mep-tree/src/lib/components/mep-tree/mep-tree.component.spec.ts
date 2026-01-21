import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { DxTreeViewComponent } from 'devextreme-angular';

import { MepTreeComponent } from './mep-tree.component';

describe('FeatureCardsComponent', () => {
  let component: MepTreeComponent;
  let fixture: ComponentFixture<MepTreeComponent>;
  const router: Router = <any>{
    navigateByUrl() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MepTreeComponent],
      providers: [{ provide: Router, useFactory: () => router },
        provideZoneChangeDetection()
      ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MepTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('events', () => {
    let mockEvent: any;

    beforeEach(() => {
      mockEvent = { target: { value: 'test' } };
    });

    describe('onSelectionChanged', () => {
      it('should emit the selection changed event', () => {
        jest.spyOn(component.selectionChangedEvent, 'emit');
        component.onSelectionChanged(mockEvent);
        expect(component.selectionChangedEvent.emit).toHaveBeenCalledWith(mockEvent);
      });
    });

    describe('onItemSelectionChanged', () => {
      it('should emit the item selection changed event', () => {
        jest.spyOn(component.itemSelectionChangedEvent, 'emit');
        component.onItemSelectionChanged(mockEvent);
        expect(component.itemSelectionChangedEvent.emit).toHaveBeenCalledWith(mockEvent);
      });
    });

    describe('onItemCollapsed', () => {
      it('should emit the item collapsed event', () => {
        jest.spyOn(component.itemCollapsedEvent, 'emit');
        component.onItemCollapsed(mockEvent);
        expect(component.itemCollapsedEvent.emit).toHaveBeenCalledWith(mockEvent);
      });
    });

    describe('onItemExpanded', () => {
      it('should emit the item expanded event', () => {
        jest.spyOn(component.itemExpandedEvent, 'emit');
        component.onItemExpanded(mockEvent);
        expect(component.itemExpandedEvent.emit).toHaveBeenCalledWith(mockEvent);
      });
    });

    describe('onContentReady', () => {
      it('should emit the content ready event', () => {
        jest.spyOn(component.contentReadyEvent, 'emit');
        component.onContentReady(mockEvent);
        expect(component.contentReadyEvent.emit).toHaveBeenCalledWith(mockEvent);
      });
    });

    describe('onItemClick', () => {
      it('should emit the item click event', () => {
        jest.spyOn(component.itemClickEvent, 'emit');
        component.onItemClick(mockEvent);
        expect(component.itemClickEvent.emit).toHaveBeenCalledWith(mockEvent);
      });
    });
  });

});
