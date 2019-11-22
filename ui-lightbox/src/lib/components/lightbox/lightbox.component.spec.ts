/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LightboxComponent } from './lightbox.component';
import { LightboxModule } from 'ngx-lightbox';
interface Album {
  src: string;
  caption: string;
  thumb: string;
}

describe('LightboxComponent', () => {
  let component: LightboxComponent;
  let fixture: ComponentFixture<LightboxComponent>;
  const album: Album = {
    src: 'img.png',
    caption: 'caption here',
    thumb: 'thumb.png'
 };
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LightboxComponent ],
      imports: [ LightboxModule],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LightboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should ngOnInit', () => {
    component.images = [];
    component.images.push(album);
    fixture.detectChanges();
    component.ngOnInit();
    expect(component).toBeTruthy();
    expect(component.images.length).toBe(component.albums.length);
    // for (let i = 0; i <= component.images.length; i++) {
    //   expect(component.images[i].src).toBe(component.albums[i].src);
    //   expect(component.images[i].thumb).toBe(component.albums[i].thumb);
    //   expect(component.images[i].caption).toBe(component.albums[i].caption);
    // }
  });

  it('should open', () => {
    component.images = [];
    component.images.push(album);
    component.open(0);
    expect(component).toBeTruthy();
  });

  it('should close', () => {
    component.images = [];
    component.images.push(album);
    component.open(0);
    component.close();
    expect(component).toBeTruthy();
  });

});
