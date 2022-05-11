import { Renderer2, ElementRef, Type } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SizeToParentDirective } from './size-to-parent.directive';

export class MockElementRef extends ElementRef {
  nativeElement = {};
}

// TODO: figure out why get error: Can't resolve all parameters for ElementRef
describe(SizeToParentDirective.name, () => {
  // let component: SizeToParentDirective;
  // let fixture: ComponentFixture<SizeToParentDirective>;
  // let renderer2: Renderer2;
  // let elementRef: ElementRef;

  // beforeEach(async(() => {
  //   TestBed.configureTestingModule({
  //     declarations: [SizeToParentDirective],
  //     providers: [Renderer2, { provide: ElementRef, useClass: MockElementRef }]
  //   }).compileComponents();
  // }));

  //beforeEach(() => {
  //fixture = TestBed.createComponent(SizeToParentDirective);
  //renderer2 = fixture.componentRef.injector.get<Renderer2>(Renderer2 as Type<Renderer2>);
  //elementRef = fixture.componentRef.injector.get<ElementRef>(ElementRef as Type<ElementRef>);
  //component = fixture.componentInstance;
  //});

  it('ngAfterViewInit and ngDoCheck', () => {
    const str = {
      nativeElement: {},
      style: { width: '', minWidth: '' },
      readOnly: false,
      offsetLeft: '',
      offsetHeight: '20',
      offsetWidth: '10',
      focus: false
    };
    const eleRef = new ElementRef(str);
    const he = ({ offsetHeight: '20', offsetWidth: '10' } as unknown) as HTMLElement;
    const renderer2 = ({ parentNode: () => he, setStyle: () => null } as unknown) as Renderer2;
    let subject = new SizeToParentDirective(renderer2, eleRef);
    subject.ngAfterViewInit();

    subject.ngDoCheck();

    expect(subject._lastHeight).toBe(he.offsetHeight);
    expect(subject._lastWidth).toBe(he.offsetWidth);

    const ele = ({ offsetHeight: '10', offsetWidth: '20' } as unknown) as HTMLElement;
    const renderer = ({ parentNode: () => ele, setStyle: () => null } as unknown) as Renderer2;
    subject = new SizeToParentDirective(renderer, eleRef);
    subject.ngAfterViewInit();

    subject._lastHeight = 15;
    subject._lastWidth = 25;

    subject.ngDoCheck();

    expect(subject._lastHeight).toBe(ele.offsetHeight);
    expect(subject._lastWidth).toBe(ele.offsetWidth);
  });

  it('Else part for ngDoCheck', () => {
    const eleRef = new ElementRef(undefined);
    const he = ({ offsetHeight: '20', offsetWidth: '10' } as unknown) as HTMLElement;
    const renderer2 = ({ parentNode: () => he, setStyle: () => null } as unknown) as Renderer2;
    const subject = new SizeToParentDirective(renderer2, eleRef);

    subject.ngDoCheck();

    expect(subject._lastHeight).toBeUndefined();
    expect(subject._lastWidth).toBeUndefined();
  });
});
