import { Component, computed, EventEmitter, input, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-drawings-converted-progress',
  templateUrl: './drawings-converted-progress.component.html',
  styleUrls: ['./drawings-converted-progress.component.scss'],
})
export class DrawingsConvertedProgressComponent {
  readonly drawingsToUpload = input(0);
  readonly drawingsUploaded = input(0);

  readonly currentProgressStyle  = computed(() => {
    const percentageCompleted = this.drawingsUploaded() / this.drawingsToUpload() * 100;
    return `conic-gradient(#0063A3 ${percentageCompleted * 3.6}deg, #ededed 0deg)`;
  });
}
