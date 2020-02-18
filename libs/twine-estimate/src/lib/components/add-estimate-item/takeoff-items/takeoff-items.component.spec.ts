import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffItemsComponent } from './takeoff-items.component';
import { ElementRef } from '@angular/core';
import { EstimateTakeOffItem } from '../add-estimate-item';

describe('TakeoffItemsComponent', () => {
  let component: TakeoffItemsComponent;
  let fixture: ComponentFixture<TakeoffItemsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffItemsComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffItemsComponent);
    component = fixture.componentInstance;
    component.item = new EstimateTakeOffItem();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
