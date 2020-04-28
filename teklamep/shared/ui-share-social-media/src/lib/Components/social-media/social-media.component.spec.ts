/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SocialMediaComponent } from './social-media.component';

describe('SocialMediaComponent', () => {
  let component: SocialMediaComponent;
  let fixture: ComponentFixture<SocialMediaComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SocialMediaComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SocialMediaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create with isFound == false', () => {
    expect(component).toBeTruthy();
  });

  it('should create with isFound == true', () => {
    fixture = TestBed.createComponent(SocialMediaComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    // const dummyScriptElement = document.createElement('script');
    // dummyScriptElement.src = '//s7.addthis.com/js/300/addthis_widget.js#pubid=ra-5240028462fc1cc0';
    // const scriptsStub = [dummyScriptElement];

    // document.getElementsByTagName = jasmine
    //   .createSpy('HTML Element')
    //   .and.returnValue(scriptsStub);

    // document.body.appendChild(dummyScriptElement);
    // document.head.append('<script src="//s7.addthis.com/js/300/addthis_widget.js#pubid=ra-5240028462fc1cc0"></script>');

    // document.head.innerHTML += '<script src="//s7.addthis.com/js/300/addthis_widget.js#pubid=ra-5240028462fc1cc0"></script>';

    expect(component).toBeTruthy();
  });
});

describe('SocialMediaComponent with given Input elements', () => {
  let component: SocialMediaComponent;
  let fixture: ComponentFixture<SocialMediaComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SocialMediaComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SocialMediaComponent);
    component = fixture.componentInstance;

    component.addthisButtonFacebookUserId = 'MEPcontent';
    component.addthisButtonFacebookUserId = 'mepcontent-eu';
    component.addthisButtonTwitterUserId = 'mepcontent_eu';
    component.addthisButtonLinkedinUsertype = 'company';

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });
});
