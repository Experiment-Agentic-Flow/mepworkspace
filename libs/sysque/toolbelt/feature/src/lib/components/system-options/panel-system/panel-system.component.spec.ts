import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PanelSystemComponent } from './panel-system.component';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('PanelSystemComponent', () => {
  let component: PanelSystemComponent;
  let fixture: ComponentFixture<PanelSystemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PanelSystemComponent],
      imports: [DxSelectBoxModule, DxTemplateModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

    }).compileComponents();

    fixture = TestBed.createComponent(PanelSystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
