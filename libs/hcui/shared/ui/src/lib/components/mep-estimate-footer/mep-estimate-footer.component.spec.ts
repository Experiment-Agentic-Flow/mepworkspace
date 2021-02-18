import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MepEstimateFooterComponent } from './mep-estimate-footer.component';

describe('MepEstimateFooterComponent', () => {
  let component: MepEstimateFooterComponent;
  let fixture: ComponentFixture<MepEstimateFooterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [MepEstimateFooterComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MepEstimateFooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });  
});
