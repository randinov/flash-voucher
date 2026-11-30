import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { QrMatrixComponent } from '../../shared/components/qr-matrix/qr-matrix.component';

@Component({
  selector: 'app-voucher-qr',
  standalone: true,
  imports: [CommonModule, QrMatrixComponent],
  templateUrl: './voucher-qr.component.html',
  styleUrls: ['./voucher-qr.component.scss'],
})
export class VoucherQrComponent {
  readonly store = inject(VoucherStoreService);
}
