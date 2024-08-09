import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypicalDropdownComponent } from './typical-dropdown.component';

describe('TypicalDropdownComponent', () => {
  let component: TypicalDropdownComponent;
  let fixture: ComponentFixture<TypicalDropdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypicalDropdownComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TypicalDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
