import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BpmComponent } from './bpm.component';
import { Title } from '@angular/platform-browser';

describe('BpmComponent', () => {
  let component: BpmComponent;
  let fixture: ComponentFixture<BpmComponent>;
  let titleService: Title;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BpmComponent ]
    })
    .compileComponents();
    fixture = TestBed.createComponent(BpmComponent);
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BpmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('title should be Construction Analytics for Building Parts Manufacturers', async () => {
    const title = 'Construction Analytics for Building Parts Manufacturers';
    titleService = TestBed.inject(Title);
    expect(titleService.getTitle()).toEqual(title);
  });
});
