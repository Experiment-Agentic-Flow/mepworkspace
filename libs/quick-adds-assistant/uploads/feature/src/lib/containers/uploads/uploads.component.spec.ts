import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadsComponent } from './uploads.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

describe('UploadsComponent', () => {
  let component: UploadsComponent;
  let fixture: ComponentFixture<UploadsComponent>;
  let storeStub: Partial<jest.Mocked<Store>>;

  beforeEach(async () => {
    storeStub = {
      select: jest.fn().mockReturnValue(of(true)),
    };

    await TestBed.configureTestingModule({
      declarations: [UploadsComponent],
      providers: [{ provide: Store, useFactory: () => storeStub }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UploadsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
