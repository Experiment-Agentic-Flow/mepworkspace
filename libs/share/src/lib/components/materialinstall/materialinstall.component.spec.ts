import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MaterialinstallComponent } from './materialinstall.component';

xdescribe('MaterialinstallComponent', () => {
  let component: MaterialinstallComponent;
  let fixture: ComponentFixture<MaterialinstallComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MaterialinstallComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MaterialinstallComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
