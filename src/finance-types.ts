export type Status = 'Paid' | 'Promised' | 'Talking' | 'Letter sent' | 'Not yet';

export interface Company {
  id: string;
  /** company name */ n: string;
  /** sector */ s: string;
  /** type inside the sector */ t: string;
  /** what they give: Sponsorship / Stall / ... */ g: string;
  /** number of stalls */ k: number;
  /** our liaison (who calls) */ l: string;
  st: Status | string;
  /** promised ₹ */ p: number;
  /** received ₹ */ r: number;
  /** last contact date, ISO yyyy-mm-dd */ lc: string;
  /** gave in the 53rd reunion ₹ */ g53: number;
  /** payment mode */ pm: string;
  /** payment ref, numbers cut */ pr: string;
  /** cleared in bank? */ pc: string;
  /** receipt no. */ rc: string;
  /** 1 = approached centrally by our letter / mail (Fund Raiser list) */ cl?: number;
}

export interface Liaison { n: string; sh: string; role: string; t: number; p: number; r: number; c: number }

export interface Stream { key: string; label: string; sub: string; count: number; promised: number; received: number; note: string }

export interface BudgetLine { head: string; planned: number; spent: number; note?: string }

export interface AccountCard { kicker: string; title: string; figures: { label: string; value: number }[]; note?: string }
export interface Accounts { cards: AccountCard[]; steps: string[]; status: [string, string][] }

export interface FinanceData {
  updated: string;
  updatedISO: string;
  target: number;
  event: string;
  closes: string;
  streams: Stream[];
  liaisons: Liaison[];
  companies: Company[];
  budget: BudgetLine[];
  accounts: Accounts;
  /** cash given to our collectors, not yet with the Treasurer (money in hand) */
  withCollectors?: { count: number; amount: number };
}
