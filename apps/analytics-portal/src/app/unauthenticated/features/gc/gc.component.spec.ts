import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GcComponent } from './gc.component';
import { Title } from '@angular/platform-browser';

describe('GcComponent', () => {
  let component: GcComponent;
  let fixture: ComponentFixture<GcComponent>;
  let titleService: Title;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GcComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('title should be Construction Analytics for Contractors', async () => {
    const title = 'Construction Analytics for Contractors';
    titleService = TestBed.inject(Title);
    expect(titleService.getTitle()).toEqual(title);
  });
});
