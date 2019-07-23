import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'contentselectorworkspacenew-loading-screen',
  templateUrl: './loading-screen.component.html',
  styleUrls: ['./loading-screen.component.scss']
})
export class LoadingScreenComponent implements OnInit {
  listVisibility: boolean = false;

   triggerBtnView() {
    let x = document.getElementById('triggerView');
    if (x.style.display === 'none') {
      x.style.display = 'block';
    } else {
      x.style.display = 'none';
    }
  }

  ngOnInit() {}
}
