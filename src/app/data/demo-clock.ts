import { wibEndOfDay } from '../shared/campaign-time';

/** Demo "now" in epoch seconds; schedules seed relative to load time, like `seeds.sql`. */
export const DEMO_NOW = Math.floor(Date.now() / 1000);
export const DEMO_END_OF_WIB_DAY = wibEndOfDay(DEMO_NOW);
export const demoMins = (minutes: number) => minutes * 60;
