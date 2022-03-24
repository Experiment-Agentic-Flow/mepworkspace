import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DistributorComponent } from './distributor.component';
import { Title } from '@angular/platform-browser';

describe('DistributorComponent', () => {
  let component: DistributorComponent;
  let fixture: ComponentFixture<DistributorComponent>;
  let titleService: Title;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DistributorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DistributorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('title should be Construction Analytics for Distributors', async () => {
    const title = 'Construction Analytics for Distributors';
    titleService = TestBed.inject(Title);
    expect(titleService.getTitle()).toEqual(title);
  });
});
