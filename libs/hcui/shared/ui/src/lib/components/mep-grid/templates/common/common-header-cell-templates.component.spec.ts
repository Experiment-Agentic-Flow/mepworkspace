import { async, TestBed } from '@angular/core/testing';
import { CommonHeaderCellTemplatesComponent } from './common-header-cell-templates.component';

describe('CommonHeaderCellTemplatesComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ 
        CommonHeaderCellTemplatesComponent,
      ],
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(CommonHeaderCellTemplatesComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
});
