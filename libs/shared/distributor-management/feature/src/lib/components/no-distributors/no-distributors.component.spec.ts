import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoDistributorsComponent } from './no-distributors.component';

describe('NoDistributorsComponent', () => {
  let component: NoDistributorsComponent;
  let fixture: ComponentFixture<NoDistributorsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NoDistributorsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NoDistributorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
