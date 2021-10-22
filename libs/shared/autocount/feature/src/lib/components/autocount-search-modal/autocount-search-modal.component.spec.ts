import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoCountSearchModalComponent } from './autocount-search-modal.component';

describe('AutocountSearchModalComponent', () => {
  let component: AutoCountSearchModalComponent;
  let fixture: ComponentFixture<AutoCountSearchModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AutoCountSearchModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoCountSearchModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
