import { Pipe, PipeTransform } from '@angular/core';
import { formatWibTime } from './wib-time';

@Pipe({ name: 'wibTime', standalone: true, pure: true })
export class WibTimePipe implements PipeTransform {
  transform(epochSeconds: number | null | undefined): string {
    return epochSeconds == null ? '' : formatWibTime(epochSeconds);
  }
}
