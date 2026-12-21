export type St = 'done' | 'track' | 'soon' | 'late' | 'unknown' | 'wait';
export type Big = { id: string; en: string; bn: string; sc: string; s: string; d: string; dep: string[]; p: number; st: St; n: number };
export type Task = { id: string; b: string; sc: string; t: string; o: string; s: string; d: string; p: number | null; st: St; n: string };
export type Sc = { code: string; en: string; bn: string; cost: number };
export type ProjectData = { at: string; today: string; event: string; from: string; to: string; big: Big[]; tasks: Task[]; sc: Sc[] };
