export type Band = 'a' | 'b' | 'c';
/** [rating, number of reviews] */
export type Rating = [number, number] | null;
export interface Hotel {
  no: number; n: string; ten: string; tbn: string; aen: string; abn: string; ad: string; ph: string; web: string;
  km: number; band: Band; lat: number; lng: number; map: string;
  g: Rating; mmt: Rating; mmtp: number; ta: Rating; bk: Rating; bkp: number;
  lo: number; hi: number; nen: string; nbn: string;
}
export interface Member { ren: string; rbn: string; nen: string; nbn: string; ph: string }
