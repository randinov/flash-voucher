import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-qr-matrix',
  standalone: true,
  imports: [CommonModule],
  styleUrls: ['./qr-matrix.component.scss'],
  template: `
    <div class="qr-matrix">
      <svg [attr.width]="size" [attr.height]="size" viewBox="0 0 21 21" shape-rendering="crispEdges">
        <rect width="21" height="21" fill="#FFFFFF" />
        <g fill="#2A0F66">
          <path d="M0,0 h7 v7 h-7 z M1,1 v5 h5 v-5 z M2,2 h3 v3 h-3 z" />
          <path d="M14,0 h7 v7 h-7 z M15,1 v5 h5 v-5 z M16,2 h3 v3 h-3 z" />
          <path d="M0,14 h7 v7 h-7 z M1,15 v5 h5 v-5 z M2,16 h3 v3 h-3 z" />
          <ng-container *ngFor="let cell of cells">
            <rect *ngIf="cell.on" [attr.x]="cell.x" [attr.y]="cell.y" width="1" height="1" />
          </ng-container>
        </g>
      </svg>
    </div>
  `,
})
export class QrMatrixComponent {
  @Input() code = 'PZ-LR50-8F3K-2Q9X';
  @Input() size = 184;

  get cells(): { x: number; y: number; on: boolean }[] {
    let seed = 0;
    for (let i = 0; i < this.code.length; i++) {
      seed = (seed * 31 + this.code.charCodeAt(i)) % 100000;
    }
    const items: { x: number; y: number; on: boolean }[] = [];
    for (let y = 0; y < 21; y++) {
      for (let x = 0; x < 21; x++) {
        const inFinder =
          (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
        if (inFinder) continue;
        const hash = (x * 17 + y * 29 + seed) % 7;
        items.push({ x, y, on: hash === 0 || hash === 2 || hash === 5 });
      }
    }
    return items;
  }
}
