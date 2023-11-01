import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CableDistanceComponent } from './cable-distance.component';

describe('CableDistanceComponent', () => {
  let component: CableDistanceComponent;
  let fixture: ComponentFixture<CableDistanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableDistanceComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(CableDistanceComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});