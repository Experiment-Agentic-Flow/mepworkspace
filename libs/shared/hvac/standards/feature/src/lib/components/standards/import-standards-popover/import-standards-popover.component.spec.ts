import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImportStandardsPopoverComponent } from './import-standards-popover.component';

describe('ImportStandardsPopoverComponent', () => {
  let component: ImportStandardsPopoverComponent;
  let fixture: ComponentFixture<ImportStandardsPopoverComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImportStandardsPopoverComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ImportStandardsPopoverComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
