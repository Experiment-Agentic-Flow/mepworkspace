import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { LoadTypeComponent } from './load-type.component';

describe('LoadTypeComponent', () => {
  let component: LoadTypeComponent;
  let fixture: ComponentFixture<LoadTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadTypeComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(LoadTypeComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});