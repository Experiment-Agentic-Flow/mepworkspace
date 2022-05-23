import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssemblyPriceLaborGridComponent } from './assembly-price-labor-grid.component';

describe('AssemblyPriceLaborGridComponent', () => {
  let component: AssemblyPriceLaborGridComponent;
  let fixture: ComponentFixture<AssemblyPriceLaborGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssemblyPriceLaborGridComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssemblyPriceLaborGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
