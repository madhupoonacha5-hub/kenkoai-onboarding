import {
  AuditDiffEntry,
  CleanedMember,
  CsvHeaders,
  LoadedDataset,
  MigrationStats,
  RawCsvRow,
  StudioProfile,
} from '../types/kenko';

export function getLuminance(hex: string): number {
  const cleanHex = /^#[0-9a-f]{6}$/i.test(hex) ? hex : '#0F766E';
  const c = [1, 3, 5].map((i) => parseInt(cleanHex.slice(i, i + 2), 16) / 255);
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export function mixWithWhite(hex: string, amount: number): string {
  const cleanHex = /^#[0-9a-f]{6}$/i.test(hex) ? hex : '#0F766E';
  return (
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(parseInt(cleanHex.slice(i, i + 2), 16) * (1 - amount) + 255 * amount)
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  );
}

export function buildCustomStudio(name: string, website: string, hexInput: string): StudioProfile {
  const validHex = /^#[0-9a-f]{6}$/i.test(hexInput.trim()) ? hexInput.trim() : '#0F766E';
  const inferredName =
    name.trim() ||
    inferStudioNameFromUrl(website) ||
    'Your Studio';

  const lower = `${inferredName} ${website}`.toLowerCase();
  const isCycle = /cycle|spin|ride|hiit|iron|athletic|burn/.test(lower);
  const isYoga = /yoga|flow|zen|breath|solstice|prana/.test(lower);

  const classes = isCycle
    ? ['45-Min Rhythm Ride', 'HIIT Burn 30', 'Power Ride', 'Strength + Sprint', 'Sunrise Cycle', 'Beats & Burn']
    : isYoga
    ? ['Power Vinyasa Flow', 'Yin & Restore', 'Hatha Basics', 'Sunrise Surya', 'Breath & Mobility', 'Evening Flow']
    : ['Morning Reformer Sculpt', 'Reformer Foundations', 'Core & Stretch', 'Signature Strength', 'Mobility Reset', 'Lunchtime Express'];

  const dark = getLuminance(validHex) > 0.65 && isCycle;

  return {
    key: 'custom',
    name: inferredName,
    website: website.trim(),
    hex: validHex,
    bg: dark ? '#14161A' : mixWithWhite(validHex, 0.92),
    ink: dark ? '#F2F4F7' : '#18181B',
    dark,
    classes,
    instructors: ['Asha', 'Rohit', 'Neha', 'Karan', 'Divya', 'Sameer'],
    bringNote: isCycle
      ? 'a towel and water. Cycling shoes are provided at reception'
      : isYoga
      ? 'a mat if you have one (rentals available), water and comfortable clothing'
      : 'grip socks, a water bottle and comfortable studio attire',
    monthlyArpuUsd: 399,
    avgMemberAutoPayUsd: 124,
  };
}

export function inferStudioNameFromUrl(url: string): string {
  if (!url.trim()) return '';
  try {
    const normalized = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
    const host = new URL(normalized).hostname.replace(/^www\./i, '').split('.')[0];
    if (!host) return '';
    return host
      .replace(/[-_]/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  } catch {
    return '';
  }
}

export function inferBrandHexFromUrl(url: string): string {
  const lower = url.toLowerCase();
  if (/cycle|hiit|iron|athletic|box/.test(lower)) return '#D97706';
  if (/yoga|solstice|zen|prana|terra/.test(lower)) return '#9A3412';
  if (/pilates|reformer|elevate|barre|align/.test(lower)) return '#0F766E';
  let hash = 0;
  for (let i = 0; i < lower.length; i++) {
    hash = lower.charCodeAt(i) + ((hash << 5) - hash);
  }
  const palette = ['#0F766E', '#1D4ED8', '#9A3412', '#4D7C0F', '#BE123C', '#0E7490'];
  return palette[Math.abs(hash) % palette.length];
}

export function uuidFrom(seed: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < seed.length; i++) {
    const c = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
  }
  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  const s = hex(h1) + hex(h2) + hex(h1 ^ 0xa5a5a5a5) + hex(h2 ^ 0x5a5a5a5a);
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-4${s.slice(13, 16)}-a${s.slice(17, 20)}-${s.slice(20, 32)}`;
}

export function parseCSV(text: string): { parsed: RawCsvRow[]; hdrs: CsvHeaders } {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }
  row.push(field);
  if (row.some((x) => x.trim())) rows.push(row);

  if (!rows.length) {
    return {
      parsed: [],
      hdrs: { id: null, name: null, email: null, phone: null, pack: null, exp: null, card: null },
    };
  }

  const rawHeaders = rows.shift()!.map((x) => x.trim());
  const lowerHeaders = rawHeaders.map((x) => x.toLowerCase());
  const idx = (re: RegExp) => lowerHeaders.findIndex((h) => re.test(h));

  const indices = {
    id: idx(/client.?id|member.?id|^id$/),
    name: idx(/name/),
    email: idx(/mail/),
    phone: idx(/phone|mobile|cell/),
    pack: idx(/pack|pass|membership/),
    exp: idx(/expir/),
    card: idx(/card|token|payment|vault/),
  };

  const hdrs: CsvHeaders = {
    id: indices.id >= 0 ? rawHeaders[indices.id] : null,
    name: indices.name >= 0 ? rawHeaders[indices.name] : null,
    email: indices.email >= 0 ? rawHeaders[indices.email] : null,
    phone: indices.phone >= 0 ? rawHeaders[indices.phone] : null,
    pack: indices.pack >= 0 ? rawHeaders[indices.pack] : null,
    exp: indices.exp >= 0 ? rawHeaders[indices.exp] : null,
    card: indices.card >= 0 ? rawHeaders[indices.card] : null,
  };

  const parsed: RawCsvRow[] = rows.map((r, rowIdx) => {
    const pick = (k: keyof typeof indices) => (indices[k] >= 0 ? (r[indices[k]] || '').trim() : '');
    const idVal = pick('id') || `MB-${10001 + rowIdx}`;
    return {
      id: idVal,
      name: pick('name'),
      email: pick('email'),
      phone: pick('phone'),
      pack: pick('pack'),
      exp: pick('exp'),
      card: pick('card'),
    };
  });

  return { parsed, hdrs };
}

export function normalizeDisplayPhone(phone: string): string | null {
  let d = (phone || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d[0] === '0') d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : null;
}

export function normalizeE164(phone: string): string | null {
  let d = (phone || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d[0] === '0') d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null;
}

export function cleanMembers(rows: RawCsvRow[], now = new Date()): MigrationStats {
  const seen = new Map<string, CleanedMember>();
  const auditDiffs: AuditDiffEntry[] = [];
  const members: CleanedMember[] = [];
  let duplicatesMerged = 0;

  rows.forEach((r, i) => {
    const emailLower = r.email.toLowerCase();
    const key = emailLower || `row${i}`;
    if (seen.has(key)) {
      duplicatesMerged++;
      const existing = seen.get(key)!;
      if (auditDiffs.filter((c) => c.type === 'Duplicate').length < 6) {
        auditDiffs.push({
          type: 'Duplicate',
          before: `${r.name} <${r.email}>`,
          after: `merged into ${existing.name}`,
        });
      }
      if (!existing.ph && normalizeDisplayPhone(r.phone)) {
        existing.ph = normalizeDisplayPhone(r.phone);
        existing.e164 = normalizeE164(r.phone);
      }
      return;
    }

    const isActive = Boolean(r.pack && (!r.exp || new Date(r.exp) >= now));
    const recoll = /^mb_/i.test(r.card);

    const member: CleanedMember = {
      ...r,
      ph: normalizeDisplayPhone(r.phone),
      e164: normalizeE164(r.phone),
      rawPhone: r.phone,
      email: emailLower,
      member_uuid: uuidFrom(emailLower || r.id || String(i)),
      active_entitlement: r.pack
        ? {
            plan: r.pack,
            status: isActive ? 'active' : 'expired',
            expires_at: r.exp || null,
          }
        : null,
      stripe_recollect_flag: recoll,
      recollect_status: recoll ? 'pending' : 'none',
    };

    seen.set(key, member);
    members.push(member);
  });

  let phonesNormalized = 0;
  let phonesNeedReview = 0;
  let activePacks = 0;
  let flaggedTokens = 0;
  const flaggedMembers: CleanedMember[] = [];

  members.forEach((u) => {
    if (u.ph) {
      phonesNormalized++;
      if (u.ph !== u.rawPhone && auditDiffs.filter((c) => c.type === 'Phone').length < 6) {
        auditDiffs.push({ type: 'Phone', before: u.rawPhone, after: u.ph });
      }
    } else {
      phonesNeedReview++;
    }
    if (u.active_entitlement && u.active_entitlement.status === 'active') activePacks++;
    if (u.stripe_recollect_flag) {
      flaggedTokens++;
      flaggedMembers.push(u);
      auditDiffs.push({
        type: 'Payment token',
        before: `${u.card.slice(0, 14)}…`,
        after: 'flagged (stripe_recollect_flag: true)',
      });
    }
  });

  return {
    totalRows: rows.length,
    uniqueMembers: members.length,
    duplicatesMerged,
    phonesNormalized,
    phonesNeedReview,
    activePacks,
    flaggedTokens,
    flaggedMembers,
    auditDiffs,
    members,
  };
}

export function generateSampleMindbodyCSV(now = new Date()): string {
  let s = 7;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const firstNames = [
    'Ananya', 'Rohan', 'Meera', 'Kabir', 'Isha', 'Arjun', 'Priya', 'Vikram',
    'Neha', 'Dev', 'Sana', 'Rahul', 'Tara', 'Nikhil', 'Divya',
  ];
  const lastNames = [
    'Rao', 'Shah', 'Iyer', 'Nair', 'Mehta', 'Reddy', 'Kapoor', 'Gupta', 'Singh', 'Menon',
  ];
  const formats = [
    (d: string) => d,
    (d: string) => `+91 ${d.slice(0, 5)} ${d.slice(5)}`,
    (d: string) => `0${d.slice(0, 5)}-${d.slice(5)}`,
    (d: string) => `(+91) ${d.slice(0, 5)} ${d.slice(5)}`,
    (d: string) => `${d.slice(0, 5)} ${d.slice(5)}`,
    (d: string) => `91-${d}`,
  ];
  const badIndices = new Set([17, 45, 88, 120, 150, 199, 250, 301, 377]);
  // Include 18 realistic Mindbody vault tokens across active auto-pays to showcase real Stripe recovery math
  const mbVaultIndices = new Set([5, 24, 48, 72, 96, 118, 144, 160, 185, 210, 238, 264, 289, 312, 333, 356, 379, 391]);

  const out = ['Client ID,Name,Email,Mobile,Active Pass,Expiry,Vault Token'];
  const baseRows: [string, string, string, string][] = [];

  for (let i = 0; i < 398; i++) {
    const cid = `MB-${10001 + i}`;
    const n = `${firstNames[i % 15]} ${lastNames[(i * 7) % 10]}`;
    const em = `${firstNames[i % 15]}.${lastNames[(i * 7) % 10]}${i}@example.com`.toLowerCase();
    const d = `9${String(Math.floor(rand() * 1e9)).padStart(9, '0')}`;
    const ph = badIndices.has(i) ? ['N/A', '12345', '', ' 98'][i % 4] : formats[i % 6](d);
    const act = (i * 7) % 398 < 142;
    const ex = new Date(now.getTime() + (act ? 1 : -1) * (20 + (i % 150)) * 864e5)
      .toISOString()
      .slice(0, 10);
    const pk = ['Unlimited Monthly Auto-Pay', '10-Class Pack', '5-Class Pack'][i % 3];
    const card = mbVaultIndices.has(i) ? `mb_vault_${1000 + i}` : i % 9 ? `tok_${5000 + i}` : '';
    const nm = i % 11 ? n : n.toUpperCase();
    const em2 = i % 13 ? em : ` ${em.toUpperCase()} `;
    baseRows.push([cid, nm, em2, d]);
    out.push([cid, nm, em2, ph, pk, ex, card].join(','));
  }

  for (let j = 0; j < 14; j++) {
    const u = baseRows[j * 27 + 3];
    out.push([
      `MB-${20001 + j}`,
      u[1].toLowerCase(),
      u[2].toUpperCase(),
      `+91 ${u[3].slice(0, 5)} ${u[3].slice(5)}`,
      '10-Class Pack',
      new Date(now.getTime() + 45 * 864e5).toISOString().slice(0, 10),
      `tok_${6000 + j}`,
    ].join(','));
  }

  return out.join('\n');
}

export function loadDatasetFromCSV(csvText: string, fileName: string): LoadedDataset {
  const { parsed, hdrs } = parseCSV(csvText);
  if (!parsed.length) {
    throw new Error('No rows parsed');
  }
  return {
    rows: parsed,
    hdrs,
    stats: cleanMembers(parsed),
    fileName,
  };
}

export function buildKenkoReadyCSV(stats: MigrationStats): string {
  const lines = [
    'member_uuid,legacy_id,name,email,e164_phone,active_plan,entitlement_status,expires_at,stripe_recollect_flag,recollect_status',
  ];
  stats.members.forEach((u) => {
    const cols = [
      u.member_uuid,
      u.id,
      u.name,
      u.email,
      u.e164 || '',
      u.active_entitlement ? u.active_entitlement.plan : '',
      u.active_entitlement ? u.active_entitlement.status : 'none',
      u.active_entitlement?.expires_at || '',
      String(u.stripe_recollect_flag),
      u.recollect_status,
    ].map((v) => `"${String(v).replace(/"/g, '""')}"`);
    lines.push(cols.join(','));
  });
  return lines.join('\n');
}

export function computeOperationalMetrics(stats: MigrationStats) {
  const pendingFlag = stats.flaggedMembers.filter((u) => u.recollect_status !== 'collected').length;
  const manualHoursSaved = ((stats.totalRows * 1.7 + 170) / 60).toFixed(1);
  const readinessPct = Math.max(70, Math.round(100 - 0.5 * pendingFlag - 0.05 * stats.phonesNeedReview));
  return { manualHoursSaved, readinessPct, pendingFlag };
}

export function computeExecutiveUnitEconomics(
  specialistCount: number,
  monthlyArpuUsd: number,
  avgAutoPayUsd: number,
  stats: MigrationStats | null
) {
  const legacyStudiosPerSpecialist = 4;
  const kenkoStudiosPerSpecialist = 42;
  const capacityMultiplier = (kenkoStudiosPerSpecialist / legacyStudiosPerSpecialist).toFixed(1);

  const legacyTotalStudios = specialistCount * legacyStudiosPerSpecialist;
  const kenkoTotalStudios = specialistCount * kenkoStudiosPerSpecialist;

  // Faster TTFD: compressing 21-day Mindbody migration to 24h pulls forward 20 days of SaaS + GMV
  const legacyDaysToLive = 21;
  const kenkoDaysToLive = 1;
  const daysAccelerated = legacyDaysToLive - kenkoDaysToLive;

  const estStudioMonthlyGmv = stats
    ? Math.max(12000, stats.activePacks * avgAutoPayUsd)
    : 18500;
  const kenkoTakeRate = 0.025; // 2.5% integrated payments margin/take
  const monthlyValuePerStudio = monthlyArpuUsd + estStudioMonthlyGmv * kenkoTakeRate;
  const acceleratedRevenuePerStudio = Math.round((monthlyValuePerStudio / 30) * daysAccelerated);
  const monthlyCohortPullForward = Math.round(acceleratedRevenuePerStudio * kenkoTotalStudios);

  // Danger Zone Churn Prevention: 28% of legacy migrations stall in Week 2 vs <2% with automated cleanup
  const legacyDangerZoneDropoffPct = 28;
  const kenkoDropoffPct = 2;
  const savedStudiosPerMonth = Math.round(
    kenkoTotalStudios * ((legacyDangerZoneDropoffPct - kenkoDropoffPct) / 100)
  );
  const protectedAnnualAcv = savedStudiosPerMonth * monthlyArpuUsd * 12;

  return {
    legacyStudiosPerSpecialist,
    kenkoStudiosPerSpecialist,
    capacityMultiplier,
    legacyTotalStudios,
    kenkoTotalStudios,
    daysAccelerated,
    acceleratedRevenuePerStudio,
    monthlyCohortPullForward,
    legacyDangerZoneDropoffPct,
    kenkoDropoffPct,
    savedStudiosPerMonth,
    protectedAnnualAcv,
  };
}
