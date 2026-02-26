import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { WbsExtendedCellTemplateComponent } from './wbs-extended-cell-template.component';

describe('WbsExtendedCellTemplateComponent', () => {
  let component: WbsExtendedCellTemplateComponent;
  let fixture: ComponentFixture<WbsExtendedCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WbsExtendedCellTemplateComponent, MockDirective(DxTemplateDirective)],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsExtendedCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
