/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */ 

import { Component, Input, OnInit } from '@angular/core';
import { LineGraphicsDialogConfig } from './types';

@Component({
  selector: 'sysque-line-graphics',
  templateUrl: './line-graphics.component.html',
  styleUrl: './line-graphics.component.scss',
})
export class LineGraphicsComponent implements OnInit {
  @Input() config: LineGraphicsDialogConfig;

  public currentColor: string;
  public patterns: string[];
  public currentPattern: string;
  public currentLineWeight: number;
  public toggle = false;

  public ngOnInit(): void {
    this.currentColor = this.config.color;
    this.patterns = this.config.patterns;
    this.currentPattern = this.config.currentPattern;
    this.currentLineWeight = this.config.lineWeight;
  }

  public onColorChange(color: string): void {
    this.currentColor = color;
  }

  public applyChanges(): void {
    this.config.color = this.currentColor;
    this.config.currentPattern = this.currentPattern;
    this.config.lineWeight = this.currentLineWeight;
    this.config.apply();
  }

  public discardChanges(): void {
    this.currentColor = this.config.color;
    this.patterns = this.config.patterns;
    this.currentPattern = this.config.currentPattern;
    this.currentLineWeight = this.config.lineWeight;
    this.config.discard();
  }

  public closeDialog(): void {
    this.config.close();
  }
}
