import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { encode } from 'uqr';

interface QrShape {
  size: number;
  path: string;
}

@Component({
  selector: 'app-qr-matrix',
  standalone: true,
  imports: [CommonModule],
  styleUrls: ['./qr-matrix.component.scss'],
  template: `
    <div class="qr-matrix">
      <svg
        [attr.width]="size"
        [attr.height]="size"
        [attr.viewBox]="'0 0 ' + qr.size + ' ' + qr.size"
        shape-rendering="crispEdges"
        role="img"
        [attr.aria-label]="'Voucher QR code ' + code">
        <rect width="100%" height="100%" fill="#FFFFFF" />
        <path [attr.d]="qr.path" fill="#2A0F66" />
      </svg>
    </div>
  `,
})
export class QrMatrixComponent {
  @Input() code = 'PZ-LR50-8F3K-2Q9X';
  @Input() size = 184;

  private cachedCode: string | null = null;
  private cachedShape: QrShape | null = null;

  get qr(): QrShape {
    if (!this.cachedShape || this.cachedCode !== this.code) {
      const matrix = encode(this.code, { ecc: 'M', border: 4 });
      let path = '';
      for (let row = 0; row < matrix.data.length; row++) {
        for (let col = 0; col < matrix.data[row].length; col++) {
          if (matrix.data[row][col]) {
            path += `M${col},${row}h1v1h-1z`;
          }
        }
      }
      this.cachedCode = this.code;
      this.cachedShape = { size: matrix.size, path };
    }
    return this.cachedShape;
  }
}
