import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RootPathSelectorComponent } from './root-path-selector.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('RootPathSelectorComponent', () => {
  let component: RootPathSelectorComponent;
  let fixture: ComponentFixture<RootPathSelectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RootPathSelectorComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

    }).compileComponents();

    fixture = TestBed.createComponent(RootPathSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
