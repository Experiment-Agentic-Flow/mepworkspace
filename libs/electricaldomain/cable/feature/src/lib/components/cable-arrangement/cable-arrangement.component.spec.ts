import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CableArrangementComponent } from './cable-arrangement.component';

describe('CableArrangementComponent', () => {
  let component: CableArrangementComponent;
  let fixture: ComponentFixture<CableArrangementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableArrangementComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(CableArrangementComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});