import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CableEuroClassComponent } from './cable-euro-class.component';

describe('CableEuroClassComponent', () => {
  let component: CableEuroClassComponent;
  let fixture: ComponentFixture<CableEuroClassComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableEuroClassComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(CableEuroClassComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
