import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BomGridComponent } from './bom-grid.component';

describe('BomGridComponent', () => {
  let component: BomGridComponent;
  let fixture: ComponentFixture<BomGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BomGridComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BomGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
