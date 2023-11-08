import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTraySystemComponent } from './cable-tray-system.component';
import { DxSelectBoxModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('CableTraySystemComponent', () => {
  let component: CableTraySystemComponent;
  let fixture: ComponentFixture<CableTraySystemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableTraySystemComponent],
      imports: [DxSelectBoxModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

    }).compileComponents();

    fixture = TestBed.createComponent(CableTraySystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
