/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input, AfterViewInit } from '@angular/core';

@Component({
  selector: 'contentselectorworkspacenew-social-media',
  templateUrl: './social-media.component.html',
  styleUrls: ['./social-media.component.scss']
})
export class SocialMediaComponent implements OnInit {
  @Input() addthisButtonLinkedinUserId: string;
  @Input() addthisButtonFacebookUserId: string;
  @Input() addthisButtonTwitterUserId: string;
  @Input() addthisButtonLinkedinUsertype: string;

  loadAPI: Promise<any>;
  constructor() {}
  public loadScript() {
    let isFound = false;
    const scripts = document.getElementsByTagName('script');
    // tslint:disable-next-line: prefer-for-of
    for (let i = 0; i < scripts.length; ++i) {
      if (
        scripts[i].getAttribute('src') != null &&
        scripts[i].getAttribute('src').includes('addthis_widget')
      ) {
        isFound = true;
      }
    }

    if (!isFound) {
      const dynamicScripts = [
        '//s7.addthis.com/js/300/addthis_widget.js#pubid=ra-5240028462fc1cc0'
      ];

      // tslint:disable-next-line: prefer-for-of
      for (let i = 0; i < dynamicScripts.length; i++) {
        const node = document.createElement('script');
        node.src = dynamicScripts[i];
        node.type = 'text/javascript';
        node.async = false;
        // tslint:disable-next-line: deprecation
        node.charset = 'utf-8';
        document.getElementsByTagName('head')[0].appendChild(node);
      }
    }
  }
  ngOnInit() {
    this.loadAPI = new Promise(resolve => {
      this.loadScript();
      resolve(true);
    });
    this.initAddThis();

  }

  initAddThis() {
    if (this.addthisButtonLinkedinUserId === undefined) {
      this.addthisButtonLinkedinUserId = 'MEPcontent';
    }
    if (this.addthisButtonFacebookUserId === undefined) {
      this.addthisButtonFacebookUserId = 'mepcontent-eu';
    }
    if (this.addthisButtonTwitterUserId === undefined) {
      this.addthisButtonTwitterUserId = 'mepcontent_eu';
    }

    if (this.addthisButtonLinkedinUsertype === undefined) {
      this.addthisButtonLinkedinUsertype = 'company';
    }
  }
}
