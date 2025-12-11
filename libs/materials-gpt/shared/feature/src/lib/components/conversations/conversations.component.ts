import { Component, DestroyRef, OnInit } from '@angular/core';
import { SidebarFacade } from '@hcworkspace/materials-gpt/shared/data-access';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DxContextMenuModule, DxTooltipModule } from 'devextreme-angular';
import { Router } from '@angular/router';
import { DxContextMenuTypes } from 'devextreme-angular/ui/context-menu';

@Component({
  selector: 'mep-conversations',
  templateUrl: './conversations.component.html',
  styleUrls: ['./conversations.component.scss'],
  standalone: true,
  imports: [CommonModule, DxContextMenuModule, DxTooltipModule],
})
export class ConversationsComponent implements OnInit {
  threads: Array<{ id: string; name: string }> = undefined;
  openedMenuThreadId: string | null = null;
  isMenuVisible: boolean = false;
  selectedThreadId: string | null = null;
  loading: boolean = true;

  constructor(
    private sidebarFacade: SidebarFacade,
    private destroyRef: DestroyRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.sidebarFacade.loadThreads();
    this.sidebarFacade.threads$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((threads) => {
      if (threads) {
        this.threads = threads;
      }
      this.loading = false;
    });

    this.sidebarFacade.openThread$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((id) => {
      if (id) {
        this.selectedThreadId = id;
      }
    });
  }

  deleteThread(threadId: string): void {
    this.sidebarFacade.deleteThread(threadId);
  }

  openThread(threadId: string): void {
    this.selectedThreadId = threadId;
    if (this.router.url.startsWith('/feedme')) {
      this.router.navigate(['/home']);
    }
    this.sidebarFacade.openThread(threadId);
  }

  showMenu(event: MouseEvent, threadId: string): void {
    event.stopPropagation();
    this.openMenuForThread(threadId);
  }

  onMenuHidden(): void {
    if (!this.isMenuVisible) {
      this.openedMenuThreadId = null;
    }
  }

  onMenuItemClick(event: DxContextMenuTypes.ItemClickEvent): void {
    const threadId = (event.itemData as { threadId: string }).threadId;
    if (threadId) {
      this.deleteThread(threadId);
      this.openedMenuThreadId = null;
    }
  }

  openMenuForThread(threadId: string): void {
    if (this.openedMenuThreadId === threadId) {
      this.isMenuVisible = false;
      this.openedMenuThreadId = null;

      return;
    }

    this.openedMenuThreadId = threadId;
    this.isMenuVisible = true;
  }

  onThreadsScroll(): void {
    if (this.isMenuVisible) {
      this.isMenuVisible = false;
      this.openedMenuThreadId = null;
    }
  }
}
