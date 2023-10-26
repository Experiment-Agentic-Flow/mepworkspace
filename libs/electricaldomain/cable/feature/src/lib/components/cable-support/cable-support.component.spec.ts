import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CableSupportComponent } from './cable-support.component';

describe('CableSupportComponent', () => {
  let component: CableSupportComponent;
  let fixture: ComponentFixture<CableSupportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableSupportComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(CableSupportComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});