const WIB_FORMAT = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Unix epoch seconds -> `HH:mm WIB` (Asia/Jakarta, UTC+7). */
export function formatWibTime(epochSeconds: number): string {
  return `${WIB_FORMAT.format(new Date(epochSeconds * 1000))} WIB`;
}
