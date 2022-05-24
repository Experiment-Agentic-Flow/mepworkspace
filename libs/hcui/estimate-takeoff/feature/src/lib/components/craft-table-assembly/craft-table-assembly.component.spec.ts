import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CraftTableAssemblyComponent } from './craft-table-assembly.component';

describe('CraftTableAssemblyComponent', () => {
  let component: CraftTableAssemblyComponent;
  let fixture: ComponentFixture<CraftTableAssemblyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CraftTableAssemblyComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CraftTableAssemblyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
