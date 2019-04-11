import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubparentaddgroupComponent } from './subparentaddgroup.component';
import { DevExtremeModule } from 'devextreme-angular';

describe('SubparentaddgroupComponent', () => {
  let component: SubparentaddgroupComponent;
  let fixture: ComponentFixture<SubparentaddgroupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SubparentaddgroupComponent ],
      imports: [DevExtremeModule]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubparentaddgroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
