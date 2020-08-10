import { Directive, Input, HostListener } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { SummaryNavigationComponent } from "./summary-navigation.component";

@Directive({
  selector: '[routerLink]'
})
export class RouterLinkDirectiveStub {
// tslint:disable-next-line: no-input-rename
  @Input('routerLink') linkParams: any;
  navigatedTo: any = null;

  @HostListener('click')
  onClick() {
    this.navigatedTo = this.linkParams;
  }
}

describe('Menu', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [
        RouterLinkDirectiveStub,
        SummaryNavigationComponent
      ],
      providers: [
        SummaryNavigationComponent
      ]
    }).compileComponents();
  });

  it('should provide Priced Items Menu link', () => {
    const fixture = TestBed.createComponent(SummaryNavigationComponent);
    const subject = fixture.componentInstance;

    expect(subject.menuData[0].link).toEqual('summary/priced-items');
  });

  it('should provide Quoted Items Menu link', () => {
    const fixture = TestBed.createComponent(SummaryNavigationComponent);
    const subject = fixture.componentInstance;

    expect(subject.menuData[1].link).toEqual('summary/quoted-items');
  });
});
