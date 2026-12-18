// The Achievements page is this file: assigned vulnerability IDs, then recognition. Everything that has a
// project page of its own is described there, not here. Add new entries at the top of their group.
export type Item = {
  id: string; // the KVE/CVE identifier, or for recognition its source and year
  title: string;
  detail?: string;
  href?: string; // internal path or external URL
  photo?: { src: string; alt: string; width: number; height: number }; // shown small; links to itself
};
export type Group = { heading: string; note?: string; items: Item[] };

export const ACHIEVEMENTS: Group[] = [
  {
    heading: 'Assigned to my findings',
    items: [
      {
        id: 'CVE-2026-112979',
        title: 'Windows State Repository Service tampering',
        detail:
          'Weak authentication in the Windows State Repository Service lets an authorized local attacker tamper with state (CWE-1390, CVSS 5.5). Found with Verdict and co-reported with a teammate; published 10 Nov 2026.',
        href: 'https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-112979',
      },
      {
        id: 'KVE-2026-1741',
        title: 'IP camera pre-auth RCE to root',
        detail:
          'Unbounded match copy in the transport parser of a consumer IP camera, reachable without credentials from the LAN. Reported to KISA via coordinated disclosure; patched, rated High severity, and awarded a bug bounty.',
        href: '/projects/ip-camera-0day/',
      },
    ],
  },
  {
    heading: 'Recognition',
    items: [
      {
        id: 'KISA · 2026',
        title: 'Outstanding Trainee, Hunting Master',
        detail:
          "Named an Outstanding Trainee of KISA's 2026 Practical Cyber Range — Hunting Master program (Jun – Aug 2026), with a certificate from the President of KISA (Korea Internet & Security Agency), presented 18 Dec 2026.",
        photo: {
          src: '/achievements/kisa-hunting-master.jpg',
          alt: 'The KISA certificate and award board for the 2026 Hunting Master program',
          width: 720,
          height: 431,
        },
      },
      {
        id: 'POC · 2026',
        title: 'MC, POC2026',
        detail:
          'Selected as an MC for POC2026, an international security conference held at The Westin Seoul Parnas, 12–13 Nov 2026, and worked the event as staff.',
        photo: {
          src: '/achievements/poc2026-staff.jpg',
          alt: 'POC2026 staff badges held up at the conference',
          width: 720,
          height: 674,
        },
      },
    ],
  },
  {
    heading: 'Reproduced from the advisory',
    note: 'Other people’s bugs, rebuilt end to end on real targets.',
    items: [
      {
        id: 'CVE-2025-55423',
        title: 'ipTIME UPnP command injection',
        detail:
          'Diffed the vulnerable and patched binaries in Ghidra, traced attacker input to the shell command, and ran it under a QEMU user-mode harness with fake SSDP/HTTP services for remote command execution.',
        href: 'https://github.com/logis11/CVE-2025-55423-analysis-and-reproduction',
      },
      {
        id: 'CVE-2026-2005',
        title: 'PostgreSQL pgcrypto heap overflow',
        detail:
          'Integer overflow in PGP session-key parsing leading to a heap overflow; built a working exploit from the advisory.',
      },
      {
        id: 'CVE-2023-42115',
        title: 'Exim SMTP AUTH out-of-bounds write',
        detail:
          'Unauthenticated out-of-bounds write in the SMTP AUTH handler; reproduced the bug and the path to code execution.',
      },
    ],
  },
];
