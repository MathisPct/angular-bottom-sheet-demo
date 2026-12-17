import { DialogRef } from '@angular/cdk/dialog';
import { Component, ElementRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FakeContent } from '../../shared/fake-content';

/** Contenu affiché dans le Dialog du CDK. */
@Component({
  selector: 'app-cdk-sheet',
  imports: [FakeContent],
  host: {
    '[class.closing]': 'closing()',
    '(animationend)': 'onAnimationEnd($event)',
  },
  template: `
    <header class="sheet-header">
      <h2 id="cdk-sheet-title">Bottom sheet CDK</h2>
      <button type="button" class="sheet-close" aria-label="Fermer" (click)="close()">✕</button>
    </header>
    <div class="sheet-body">
      <app-fake-content />
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: #fff;
      animation: slide-in 0.3s cubic-bezier(0.2, 0, 0, 1);
    }

    :host(.closing) {
      animation: slide-out 0.25s cubic-bezier(0.3, 0, 1, 1) forwards;
    }

    @keyframes slide-in {
      from {
        transform: translateY(100%);
      }
    }

    @keyframes slide-out {
      to {
        transform: translateY(100%);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      :host,
      :host(.closing) {
        animation-duration: 1ms;
      }
    }
  `,
})
export class CdkSheet {
  private readonly dialogRef = inject(DialogRef);
  private readonly host = inject(ElementRef<HTMLElement>);
  protected readonly closing = signal(false);

  constructor() {
    this.dialogRef.keydownEvents.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.close();
      }
    });
    this.dialogRef.backdropClick.pipe(takeUntilDestroyed()).subscribe(() => this.close());
  }

  close(): void {
    this.closing.set(true);
  }

  onAnimationEnd(event: AnimationEvent): void {
    // L'événement remonte aussi depuis les enfants : on ne garde que celui de l'hôte.
    if (this.closing() && event.target === this.host.nativeElement) {
      this.dialogRef.close();
    }
  }
}
