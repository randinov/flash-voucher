import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ArtworkType } from '../../../types/voucher.types';

@Component({
  selector: 'app-campaign-artwork',
  standalone: true,
  imports: [CommonModule],
  styleUrls: ['./campaign-artwork.component.scss'],
  template: `
    <div class="campaign-artwork" [ngSwitch]="type">
      <!-- Pizza -->
      <svg *ngSwitchCase="'pizza'" class="campaign-artwork__svg" viewBox="0 0 180 140" fill="none">
        <circle cx="90" cy="76" r="56" fill="#FDE68A" stroke="#FFFBEB" stroke-width="5" />
        <circle cx="90" cy="76" r="46" fill="#F59E0B" />
        <line x1="90" y1="30" x2="90" y2="122" stroke="#D97706" stroke-width="2" />
        <line x1="44" y1="76" x2="136" y2="76" stroke="#D97706" stroke-width="2" />
        <line x1="58" y1="44" x2="122" y2="108" stroke="#D97706" stroke-width="2" />
        <line x1="122" y1="44" x2="58" y2="108" stroke="#D97706" stroke-width="2" />
        <circle cx="72" cy="56" r="8" fill="#B91C1C" />
        <circle cx="108" cy="58" r="8" fill="#B91C1C" />
        <circle cx="90" cy="78" r="8" fill="#B91C1C" />
        <circle cx="64" cy="92" r="8" fill="#B91C1C" />
        <circle cx="114" cy="92" r="8" fill="#B91C1C" />
        <ellipse cx="82" cy="68" rx="5" ry="3" fill="#15803D" />
        <ellipse cx="102" cy="72" rx="5" ry="3" fill="#15803D" />
        <ellipse cx="86" cy="95" rx="5" ry="3" fill="#15803D" />
      </svg>

      <!-- Coffee -->
      <svg *ngSwitchCase="'coffee'" class="campaign-artwork__svg" viewBox="0 0 180 140" fill="none">
        <ellipse cx="90" cy="116" rx="52" ry="10" fill="#E5E7EB" />
        <path d="M56 52H120V86C120 103.673 105.673 118 88 118C70.3269 118 56 103.673 56 86V52Z" fill="#FFFFFF" />
        <path d="M120 62H130C136.627 62 142 67.3726 142 74C142 80.6274 136.627 86 130 86H120" stroke="#FFFFFF" stroke-width="7" />
        <ellipse cx="88" cy="52" rx="32" ry="8" fill="#6F4E37" />
        <path d="M88 56C85 52 81 51 81 48C81 46 83 45 85 45C86.5 45 87.5 46 88 47C88.5 46 89.5 45 91 45C93 45 95 46 95 48C95 51 91 52 88 56Z" fill="#FFFBEB" />
      </svg>

      <!-- Burger -->
      <svg *ngSwitchCase="'burger'" class="campaign-artwork__svg" viewBox="0 0 180 140" fill="none">
        <path d="M48 64C48 42 132 42 132 64H48Z" fill="#D97706" />
        <rect x="44" y="64" width="92" height="8" rx="4" fill="#16A34A" />
        <rect x="46" y="72" width="88" height="7" rx="3.5" fill="#DC2626" />
        <polygon points="48,79 132,79 124,87 56,87" fill="#FACC15" />
        <rect x="46" y="85" width="88" height="14" rx="7" fill="#451A03" />
        <path d="M48 99H132V106C132 112 126 116 120 116H60C54 116 48 112 48 106V99Z" fill="#D97706" />
      </svg>

      <!-- Salad -->
      <svg *ngSwitchCase="'salad'" class="campaign-artwork__svg" viewBox="0 0 180 140" fill="none">
        <circle cx="72" cy="64" r="18" fill="#22C55E" />
        <circle cx="94" cy="58" r="20" fill="#16A34A" />
        <circle cx="112" cy="66" r="17" fill="#4ADE80" />
        <circle cx="82" cy="62" r="6" fill="#EF4444" />
        <circle cx="104" cy="64" r="6" fill="#EF4444" />
        <path d="M48 70H132C132 98 114 116 90 116C66 116 48 98 48 70Z" fill="#FFFFFF" />
      </svg>

      <!-- Sneaker -->
      <svg *ngSwitchCase="'sneaker'" class="campaign-artwork__svg" viewBox="0 0 180 140" fill="none">
        <path d="M42 96L54 62L78 68L98 54L138 84C144 88 144 96 138 100H42V96Z" fill="#3D1A8C" />
        <path d="M40 96H142V106C142 109 139 112 136 112H44C41 112 40 109 40 106V96Z" fill="#FFFFFF" />
        <path d="M68 84L114 74" stroke="#FFC21A" stroke-width="6" stroke-linecap="round" />
      </svg>

      <!-- Sushi -->
      <svg *ngSwitchCase="'sushi'" class="campaign-artwork__svg" viewBox="0 0 180 140" fill="none">
        <ellipse cx="90" cy="84" rx="64" ry="26" fill="#F8FAFC" />
        <rect x="52" y="64" width="22" height="14" rx="7" fill="#FB7185" />
        <rect x="79" y="62" width="22" height="14" rx="7" fill="#F97316" />
        <rect x="106" y="64" width="22" height="14" rx="7" fill="#FB7185" />
        <line x1="42" y1="42" x2="128" y2="62" stroke="#D97706" stroke-width="3" />
      </svg>

      <!-- Skincare -->
      <svg *ngSwitchCase="'skincare'" class="campaign-artwork__svg" viewBox="0 0 180 140" fill="none">
        <rect x="54" y="46" width="24" height="62" rx="6" fill="#FFFFFF" />
        <rect x="86" y="58" width="22" height="50" rx="6" fill="#EC4899" />
        <rect x="92" y="44" width="10" height="14" rx="2" fill="#F472B6" />
        <rect x="116" y="68" width="16" height="40" rx="4" fill="#BE185D" />
      </svg>

      <!-- Boba -->
      <svg *ngSwitchDefault class="campaign-artwork__svg" viewBox="0 0 180 140" fill="none">
        <line x1="98" y1="24" x2="90" y2="52" stroke="#FACC15" stroke-width="6" stroke-linecap="round" />
        <polygon points="66,48 114,48 106,114 74,114" fill="#C49A6C" />
        <rect x="62" y="44" width="56" height="7" rx="3.5" fill="#FFFFFF" />
        <circle cx="80" cy="104" r="4" fill="#1E1B4B" />
        <circle cx="90" cy="106" r="4" fill="#1E1B4B" />
        <circle cx="100" cy="103" r="4" fill="#1E1B4B" />
        <circle cx="85" cy="96" r="4" fill="#1E1B4B" />
        <circle cx="95" cy="96" r="4" fill="#1E1B4B" />
      </svg>
    </div>
  `,
})
export class CampaignArtworkComponent {
  @Input({ required: true }) type!: ArtworkType;
}
