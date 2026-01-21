import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideZoneChangeDetection } from '@angular/core';
import { ComparisonItemComponent } from "./comparison-item-component";

describe('ComparisonItemDialog', () => {
  let component: ComparisonItemComponent;
  let fixture: ComponentFixture<ComparisonItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ComparisonItemComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ComparisonItemComponent);
    component = fixture.componentInstance;
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });
});
