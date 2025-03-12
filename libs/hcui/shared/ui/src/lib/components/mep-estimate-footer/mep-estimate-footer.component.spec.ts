import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MepEstimateFooterComponent } from './mep-estimate-footer.component';
import { Directive, Input } from '@angular/core';

describe('MepEstimateFooterComponent', () => {
  let component: MepEstimateFooterComponent;
  let fixture: ComponentFixture<MepEstimateFooterComponent>;

  @Directive({
  selector: '[routerLink]',
  standalone: false
})
  class RouterLinkStubDirective {
    @Input() routerLink;
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [MepEstimateFooterComponent, RouterLinkStubDirective]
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
