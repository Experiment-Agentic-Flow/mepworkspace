import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MepNoDataPlaceholderComponent } from './mep-no-data-placeholder.component';

describe('FeatureCardsComponent', () => {
  let component: MepNoDataPlaceholderComponent;
  let fixture: ComponentFixture<MepNoDataPlaceholderComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MepNoDataPlaceholderComponent],
      providers: [{ provide: Router, useValue: { navigateByUrl: jest.fn() } }],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(MepNoDataPlaceholderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

});
