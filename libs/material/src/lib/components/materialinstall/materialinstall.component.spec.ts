import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MaterialinstallComponent } from './materialinstall.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('MaterialinstallComponent', () => {
  let component: MaterialinstallComponent;
  let fixture: ComponentFixture<MaterialinstallComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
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
