import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssemblyPriceLaborComponent } from './assembly-price-labor.component';

describe('AssemblyPriceLaborComponent', () => {
  let component: AssemblyPriceLaborComponent;
  let fixture: ComponentFixture<AssemblyPriceLaborComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssemblyPriceLaborComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssemblyPriceLaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
