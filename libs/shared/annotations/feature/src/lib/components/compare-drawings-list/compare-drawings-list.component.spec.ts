import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompareDrawingsListComponent } from './compare-drawings-list.component';

describe('CompareDrawingsListComponent', () => {
  let component: CompareDrawingsListComponent;
  let fixture: ComponentFixture<CompareDrawingsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompareDrawingsListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CompareDrawingsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
