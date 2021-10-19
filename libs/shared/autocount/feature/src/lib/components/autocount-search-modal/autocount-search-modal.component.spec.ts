import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutocountSearchModalComponent } from './autocount-search-modal.component';

describe('AutocountSearchModalComponent', () => {
  let component: AutocountSearchModalComponent;
  let fixture: ComponentFixture<AutocountSearchModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AutocountSearchModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutocountSearchModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
