import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IndirectlaborComponent } from './indirectlabor.component';
import { DevExtremeModule } from 'devextreme-angular';

fdescribe('IndirectlaborComponent', () => {
  let component: IndirectlaborComponent;
  let fixture: ComponentFixture<IndirectlaborComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IndirectlaborComponent ],
      imports: [DevExtremeModule],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IndirectlaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
