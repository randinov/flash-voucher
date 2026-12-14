import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { QrMatrixComponent } from '../../shared/components/qr-matrix/qr-matrix.component';
import { WibTimePipe } from '../../shared/wib-time.pipe';

@Component({
  selector: 'app-voucher-qr',
  standalone: true,
  imports: [CommonModule, QrMatrixComponent, WibTimePipe],
  templateUrl: './voucher-qr.component.html',
  styleUrls: ['./voucher-qr.component.scss'],
})
export class VoucherQrComponent implements OnInit {
  readonly store = inject(VoucherStoreService);
  private readonly route = inject(ActivatedRoute);

  ngOnInit(): void {
    const code = this.route.snapshot.paramMap.get('code');
    if (code) {
      this.store.selectedVoucherCode.set(code);
    }
  }
}
