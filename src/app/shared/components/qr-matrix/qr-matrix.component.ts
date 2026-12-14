import { Component, Input, OnChanges } from '@angular/core';
import qrcode from 'qrcode-generator';

@Component({
  selector: 'app-qr-matrix',
  standalone: true,
  templateUrl: './qr-matrix.component.html',
  styleUrls: ['./qr-matrix.component.scss'],
})
export class QrMatrixComponent implements OnChanges {
  @Input() code = 'PZ-LR50-8F3K-2Q9X';
  @Input() size = 184;

  /** Quiet-zone border in modules, required for scanners. */
  readonly margin = 4;
  count = 0;
  path = '';

  get extent(): number {
    return this.count + this.margin * 2;
  }

  get viewBox(): string {
    return `0 0 ${this.extent} ${this.extent}`;
  }

  ngOnChanges(): void {
    const qr = qrcode(0, 'M');
    qr.addData(this.code || ' ');
    qr.make();
    this.count = qr.getModuleCount();

    const parts: string[] = [];
    for (let row = 0; row < this.count; row++) {
      for (let col = 0; col < this.count; col++) {
        if (qr.isDark(row, col)) {
          parts.push(`M${col + this.margin},${row + this.margin}h1v1h-1z`);
        }
      }
    }
    this.path = parts.join('');
  }
}
