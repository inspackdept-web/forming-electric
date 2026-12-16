export type Lang = 'en' | 'id';

export interface MachineAudit {
  id: string;
  name: string;
  lineType: 'DG' | 'TG';
  sections: number;
  old361: number;
  kw4_239: number;
  new851: number;
  diff: number;
  noteEn: string;
  noteId: string;
}

export interface SpareInventory {
  id: string;
  typeEn: string;
  typeId: string;
  status: 'OBSOLETE' | 'PRODUCTION';
  wsBad: number;
  dj1Bad: number;
  dj2Bad: number;
  badTotal: number;
  storeGood: number;
  workshopGood: number;
  goodTotal: number;
}

export const UNIT_COST = {
  old361: 1078,
  new851: 3659,
} as const;

export const MACHINES: MachineAudit[] = [
  {
    id: '11/DG',
    name: 'MC 11/DG',
    lineType: 'DG',
    sections: 8,
    old361: 5,
    kw4_239: 0,
    new851: 3,
    diff: 0,
    noteEn: '37.5% migrated to SCS-0851',
    noteId: '37,5% sudah migrasi ke SCS-0851',
  },
  {
    id: '12/DG',
    name: 'MC 12/DG',
    lineType: 'DG',
    sections: 8,
    old361: 8,
    kw4_239: 0,
    new851: 0,
    diff: 0,
    noteEn: '100% legacy SCS-0361 (zero new units)',
    noteId: '100% tipe lama SCS-0361 (belum ada unit baru)',
  },
  {
    id: '14/DG',
    name: 'MC 14/DG',
    lineType: 'DG',
    sections: 8,
    old361: 5,
    kw4_239: 0,
    new851: 1,
    diff: 2,
    noteEn: '2 missing section slots (Diff)',
    noteId: 'Selisih 2 slot section kosong (Diff)',
  },
  {
    id: '21/TG',
    name: 'MC 21/TG',
    lineType: 'TG',
    sections: 12,
    old361: 9,
    kw4_239: 1,
    new851: 0,
    diff: 2,
    noteEn: 'Highest legacy count + 4KW mismatch + 2 Diff',
    noteId: 'Tipe lama terbanyak + 1 unit 4KW + 2 Diff',
  },
  {
    id: '22/DG',
    name: 'MC 22/DG',
    lineType: 'DG',
    sections: 6,
    old361: 3,
    kw4_239: 0,
    new851: 3,
    diff: 0,
    noteEn: '50% migrated to SCS-0851',
    noteId: '50% sudah migrasi ke SCS-0851',
  },
  {
    id: '24/TG',
    name: 'MC 24/TG',
    lineType: 'TG',
    sections: 12,
    old361: 8,
    kw4_239: 0,
    new851: 4,
    diff: 0,
    noteEn: '33.3% migrated (Triple Gob line)',
    noteId: '33,3% sudah migrasi (line Triple Gob)',
  },
];

export const SPARES: SpareInventory[] = [
  {
    id: 'old',
    typeEn: 'SCS-0361-GR01 (Old / 325W)',
    typeId: 'SCS-0361-GR01 (Tipe Lama / 325W)',
    status: 'OBSOLETE',
    wsBad: 4,
    dj1Bad: 8,
    dj2Bad: 0,
    badTotal: 12,
    storeGood: 0,
    workshopGood: 1,
    goodTotal: 1,
  },
  {
    id: 'new',
    typeEn: 'SCS-0851-GR01 (New / 325W)',
    typeId: 'SCS-0851-GR01 (Tipe Baru / 325W)',
    status: 'PRODUCTION',
    wsBad: 1,
    dj1Bad: 0,
    dj2Bad: 0,
    badTotal: 1,
    storeGood: 0,
    workshopGood: 1,
    goodTotal: 1,
  },
];

export function formatUsd(value: number): string {
  return '$' + Math.round(value).toLocaleString('en-US');
}
