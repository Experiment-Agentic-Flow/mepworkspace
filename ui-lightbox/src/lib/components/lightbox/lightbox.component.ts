/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input } from '@angular/core';
import { Lightbox } from 'ngx-lightbox';
interface Album {
  src: string;
  caption: string;
  thumb: string;
}

@Component({
  selector: 'contentselectorworkspacenew-lightbox',
  templateUrl: './lightbox.component.html',
  styleUrls: ['./lightbox.component.scss']
})
export class LightboxComponent implements OnInit {
  albums: Array<Album> = [];
  @Input() images: Album[];
  constructor(private lightbox: Lightbox) {}

  ngOnInit() {
    if (this.images !== undefined) {
      for (const image of this.images) {
        const album = {
          src: image.src,
          caption: image.caption,
          thumb: image.thumb
        };
        this.albums.push(album);
      }
    }
  }
  open(index: number): void {
    // open lightbox
    this.lightbox.open(this.albums, index);
  }
  close(): void {
    // close lightbox programmatically
    this.lightbox.close();
  }
}
