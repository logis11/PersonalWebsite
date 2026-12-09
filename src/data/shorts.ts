// Cards for /shorts/, a short-form feed of security notes. One card per idea.
// c: topic key from TOPICS. A card with `a` is a quiz: the answer stays hidden until tapped.
// `code` keeps its line breaks; everything else is plain text. `src` is a search phrase for "Dig deeper".
export type Card = {
  id: string;
  c: 'cr' | 'ex' | 'wn' | 'em';
  t: string;
  b?: string;
  code?: string;
  k?: string;
  a?: string;
  src?: string;
};

export const TOPICS = { cr: 'Crypto', ex: 'Exploitation', wn: 'Windows', em: 'Embedded / eCTF' } as const;

// Wikipedia categories sampled between cards when the reader is online.
export const WIKI_CATEGORIES = [
  'Cryptographic attacks',
  'Side-channel attacks',
  'Computer security exploits',
  'Cryptographic hash functions',
  'Public-key cryptography',
  'Block cipher modes of operation',
  'Software bugs',
];

export const CARDS: Card[] = [
  /* ---------- Crypto ---------- */
  {
    id: 'cr-ecdsa-reuse', c: 'cr', t: 'ECDSA nonce reuse',
    b: 'A signature is s = k⁻¹(z + r·d) mod n. Two signatures made with the same k share the same r. Subtract the two equations and k falls out; from k, the private key d falls out.',
    code: `k = (z1 − z2) / (s1 − s2)   mod n
d = (s1·k − z1) / r         mod n`,
    k: 'Two signatures with the same r give you the private key. This is how the PS3 signing key fell in 2010.',
    src: 'PS3 ECDSA nonce reuse fail0verflow',
  },
  {
    id: 'cr-hnp', c: 'cr', t: 'A few leaked nonce bits are enough',
    b: 'The nonce does not have to repeat. If a few top or bottom bits of each k are known or biased, recovering d becomes a Hidden Number Problem, solved with lattice reduction (LLL/BKZ). The fewer bits leak, the more signatures you need.',
    k: 'Leaking only the bit length of the nonce through timing was enough to recover keys: Minerva and TPM-Fail, 2019.',
    src: 'Hidden Number Problem lattice ECDSA',
  },
  {
    id: 'cr-rfc6979', c: 'cr', t: 'Deterministic nonces and fault injection',
    b: 'RFC 6979 and EdDSA derive k from the private key and the message hash. That removes RNG failures, but signing the same message twice now reuses k. Sign once cleanly and once with a glitch that corrupts the computation, and the pair reveals the key.',
    k: 'Determinism trades an RNG problem for a fault-injection surface. On a device, verify a signature before releasing it.',
    src: 'deterministic signature fault attack EdDSA',
  },
  {
    id: 'cr-padding', c: 'cr', t: 'CBC padding oracle',
    b: 'If the decrypting side tells "bad padding" apart from any other error (by message, status code or time), you can tweak the previous block and recover the plaintext one byte at a time, at most 256 queries per byte.',
    code: `P[i] = D(C[i]) ⊕ C[i−1]
set the last byte of C[i−1] to g; if padding 0x01 is accepted,
last byte of D(C[i]) = g ⊕ 0x01`,
    k: 'The fix is encrypt-then-MAC. Check the MAC first and the padding check is never reached.',
    src: 'Vaudenay CBC padding oracle 2002',
  },
  {
    id: 'cr-gcm', c: 'cr', t: 'AES-GCM nonce reuse',
    b: 'GCM is CTR encryption plus GHASH authentication. Repeat a nonce and (1) the keystream repeats, exposing P1⊕P2, and (2) two tags give a polynomial in the authentication key H. Its roots give H, and with H you can forge any message.',
    k: 'In GCM a repeated nonce costs confidentiality and integrity at once.',
    src: 'GCM forbidden attack Joux nonce reuse',
  },
  {
    id: 'cr-twotime', c: 'cr', t: 'The two-time pad',
    b: 'Reuse a CTR or stream-cipher keystream and the XOR of the two ciphertexts is the XOR of the two plaintexts, no key needed. Guess part of one plaintext (a crib) and the other one appears.',
    code: `C1 ⊕ C2 = P1 ⊕ P2
"HTTP/1.1 " ⊕ (C1 ⊕ C2) → the same bytes of P2`,
    k: 'A reused keystream hands over plaintext without the key.',
    src: 'crib dragging two time pad',
  },
  {
    id: 'cr-lenext', c: 'cr', t: 'Length extension',
    b: 'SHA-256, SHA-1 and MD5 are Merkle–Damgård hashes: the digest is the final internal state. Knowing H(secret‖m) and the length of the secret, you can compute H(secret‖m‖pad‖ext) without the secret.',
    k: 'Use HMAC for MACs. SHA-3, SHA-512/256 and BLAKE2/3 are not vulnerable.',
    src: 'hash length extension attack',
  },
  {
    id: 'cr-rsa-e3', c: 'cr', t: 'RSA with e = 3 and no padding',
    b: 'If m³ < N, the modulus never does anything: the integer cube root of c is m. Send the same m under three different moduli and the CRT rebuilds m³ (Håstad).',
    code: `c = m^3 mod N,  m^3 < N
m = iroot(c, 3)`,
    k: 'Textbook RSA is not encryption. Padding such as OAEP is required.',
    src: 'Hastad broadcast attack small e',
  },
  {
    id: 'cr-gcd', c: 'cr', t: 'Take the gcd of public keys',
    b: 'If two RSA moduli share a prime, gcd(N1, N2) = p factors both. A 2012 scan of TLS and SSH keys across the internet broke large numbers of embedded devices this way: they generated keys right after boot, short on entropy.',
    k: 'Factoring can be hard and keys still fall if key generation is bad. With many keys, run pairwise gcds first.',
    src: 'Mining your Ps and Qs 2012',
  },
  {
    id: 'cr-bleich', c: 'cr', t: 'Bleichenbacher’s oracle',
    b: 'If you can tell whether an RSA PKCS#1 v1.5 decryption starts with 00 02, hundreds of thousands to millions of queries decrypt any ciphertext or produce a signature. The 1998 attack came back in 2017 as ROBOT, in major TLS products.',
    k: 'A 20-year-old oracle comes back with every new implementation.',
    src: 'ROBOT attack Bleichenbacher 2017',
  },
  {
    id: 'cr-ct', c: 'cr', t: 'Constant-time comparison',
    b: 'memcmp stops at the first mismatch. Use it to check a MAC or a PIN and the response time tells an attacker how many leading bytes are right, so they can guess one byte at a time.',
    code: `int ct_eq(const uint8_t *a, const uint8_t *b, size_t n) {
    uint8_t d = 0;
    for (size_t i = 0; i < n; i++) d |= a[i] ^ b[i];
    return d == 0;
}`,
    k: 'Comparison time must not depend on the input. Check the disassembly: the compiler may add an early exit.',
    src: 'constant time comparison timing attack',
  },
  {
    id: 'cr-invcurve', c: 'cr', t: 'Invalid curve attack',
    b: 'If an ECDH implementation does not check that a received point lies on the curve, the attacker sends a point of small order on a curve with a different b. The addition formulas never use b, so the computation runs and leaks d mod that small order. Collect several and the CRT rebuilds d.',
    k: 'Always check that a received public point is on the curve and is not the point at infinity.',
    src: 'invalid curve attack ECDH',
  },
  {
    id: 'cr-ecb', c: 'cr', t: 'Byte-at-a-time ECB',
    b: 'ECB maps equal plaintext blocks to equal ciphertext blocks. If a server returns E(your input ‖ secret), shorten your input one byte at a time so the next secret byte lands at the end of a block, then compare against 256 candidates.',
    k: 'If you control where block boundaries fall, ECB becomes an oracle.',
    src: 'cryptopals byte-at-a-time ECB decryption',
  },
  {
    id: 'cr-md5', c: 'cr', t: 'MD5 chosen-prefix collisions',
    b: 'In 2012 the Flame malware used an MD5 chosen-prefix collision to forge a Microsoft code-signing certificate and pose as Windows Update. SHA-1 followed: an identical-prefix collision in 2017 (SHAttered) and a chosen-prefix one in 2020 (Shambles).',
    k: 'Sign with a hash whose collision resistance is broken and forged certificates follow.',
    src: 'Flame MD5 chosen prefix collision certificate',
  },
  {
    id: 'cr-mt', c: 'cr', t: 'Recovering MT19937 state',
    b: 'The Mersenne Twister is not a cryptographic generator. Collect 624 consecutive 32-bit outputs, invert the tempering, and you have the entire internal state and every future output.',
    code: `y ^= y >> 11
y ^= (y << 7)  & 0x9d2c5680
y ^= (y << 15) & 0xefc60000
y ^= y >> 18        # every step is invertible`,
    k: 'Tokens made with random.random() or rand() are predictable.',
    src: 'MT19937 untemper state recovery',
  },
  {
    id: 'cr-lcg', c: 'cr', t: 'Recovering LCG parameters',
    b: 'x(n+1) = a·x(n) + c mod m. If outputs are the raw state, a handful of them give m. With t(n) = x(n+1) − x(n), the value t(n+2)·t(n) − t(n+1)² is a multiple of m, so the gcd of a few of them is m.',
    k: 'Even truncated outputs often fall to a lattice.',
    src: 'LCG unknown modulus crack',
  },

  /* ---------- Exploitation ---------- */
  {
    id: 'ex-nonull', c: 'ex', t: 'Freed, but never set to NULL',
    b: 'Without x->buf = NULL after kfree(x->buf), the stale pointer gets used again (use-after-free) or freed again (double free). Still the top cause of UAF.',
    code: `kfree(s->buf);
/* s->buf = NULL;  ← missing */
...
memcpy(s->buf, data, len);   // UAF`,
    k: 'One grep finds candidates: is kfree(X->Y) followed by X->Y = NULL?',
    src: 'use after free kfree NULL pattern',
  },
  {
    id: 'ex-slot', c: 'ex', t: 'What goes into the freed slot',
    b: 'A freed slot goes to the next allocation from the same cache (the same size class). Getting an object with a function pointer, credentials or a length field into that slot is the heart of the exploit. On Linux, msg_msg and pipe_buffer are the usual spray objects.',
    k: 'Before asking what to overwrite, ask which privileged objects can land in this slot.',
    src: 'msg_msg pipe_buffer kernel heap spray',
  },
  {
    id: 'ex-dfetch', c: 'ex', t: 'Double fetch',
    b: 'The kernel reads user memory twice: once to check, once to use. Another thread changes the value in between, so the check passes and the copy uses a larger length.',
    code: `get_user(len, &u->len);
if (len > sizeof(buf)) return -EINVAL;
...
get_user(len, &u->len);              // read again
copy_from_user(buf, u->data, len);`,
    k: 'Copy a user value into the kernel once and use only that copy.',
    src: 'double fetch kernel TOCTOU',
  },
  {
    id: 'ex-mul', c: 'ex', t: 'Overflow in the allocation size',
    b: 'Compute count × size in 32 bits and it wraps: the buffer is small, the copy still runs count times. When the count comes straight off the network through ntohl, that is a remote heap overflow.',
    code: `uint32_t n  = ntohl(hdr->count);
uint32_t sz = n * 16;        // n = 0x10000001 → 16
item *v = malloc(sz);
for (uint32_t i = 0; i < n; i++) read_item(&v[i]);`,
    k: 'ntohl/ntohs → size arithmetic → memcpy is the first query to run on a new target.',
    src: 'integer overflow allocation size',
  },
  {
    id: 'ex-safelink', c: 'ex', t: 'tcache safe-linking',
    b: 'Since glibc 2.32, tcache and fastbin next pointers are not stored as is. They are XORed with the address of the slot they live in, shifted right by 12. Tcache poisoning now needs a heap address leak first.',
    code: `stored = (pos >> 12) ^ next
next   = (pos >> 12) ^ stored`,
    k: 'Read the last entry of a bin (next = NULL) and stored = pos >> 12: the leak comes for free.',
    src: 'glibc safe-linking PROTECT_PTR',
  },
  {
    id: 'ex-fmt', c: 'ex', t: 'Format strings',
    b: 'printf(user) reads the stack with %p and, with %n, writes the number of bytes printed so far to the address in the matching argument. With %hhn, one byte at a time, that is an arbitrary write.',
    code: `printf(buf);          // vulnerable
printf("%s", buf);    // safe`,
    k: 'A read and a write in one bug. _FORTIFY_SOURCE=2 rejects %n in a format string that sits in writable memory.',
    src: 'format string attack hhn',
  },
  {
    id: 'ex-canary', c: 'ex', t: 'Brute-forcing a canary through fork',
    b: 'A child created by fork() inherits its parent’s stack canary. Overwrite the canary one byte at a time and watch whether the child dies. A 64-bit canary always starts with 0x00, so at most 7 × 256 = 1,792 tries.',
    k: 'A secret that is not re-randomized on restart turns brute force from exponential into linear. The child inherits the ASLR layout too.',
    src: 'stack canary brute force fork server',
  },
  {
    id: 'ex-pwnkit', c: 'ex', t: 'PwnKit: argc can be 0',
    b: 'pkexec assumed argc is at least 1. With argc = 0, reading argv[1] reads envp[0], and writing it reintroduces dangerous variables such as GCONV_PATH. It sat in the default install of every major distribution for 12 years (CVE-2021-4034).',
    k: 'Question the invariants so obvious that nobody wrote them down.',
    src: 'CVE-2021-4034 PwnKit Qualys',
  },
  {
    id: 'ex-regresshion', c: 'ex', t: 'regreSSHion',
    b: 'sshd’s LoginGraceTime signal handler calls functions that are not async-signal-safe (syslog, and through it malloc and free). A bug fixed in 2006 (CVE-2006-5051) came back in OpenSSH 8.5p1 in 2020 when one #ifdef was removed. The result was an unauthenticated remote root race on glibc Linux (CVE-2024-6387).',
    k: '“It’s old, so it’s been checked” is not evidence. A security fix without a regression test comes back.',
    src: 'CVE-2024-6387 regreSSHion',
  },
  {
    id: 'ex-dirtypipe', c: 'ex', t: 'Dirty Pipe',
    b: 'When splice linked a file’s page-cache page into a pipe buffer, the buffer’s flags were never initialized, so a stale PIPE_BUF_FLAG_CAN_MERGE survived. A later write merged into the page cache of a read-only file, letting any user overwrite SUID binaries or /etc/passwd (CVE-2022-0847).',
    k: 'One missing initialization. You only see it by following the whole lifetime: allocate, initialize, reuse.',
    src: 'CVE-2022-0847 Dirty Pipe',
  },
  {
    id: 'ex-abort', c: 'ex', t: 'Error paths are the dangerous ones',
    b: 'Tests exercise the normal path; error paths almost never run. An abort path that unwinds a multi-step operation is not guaranteed to undo exactly what the commit path did. It drops one reference too few, or frees before unlinking.',
    k: 'Put the commit and abort callbacks side by side and check the operations line by line for symmetry.',
    src: 'error path refcount bug abort commit',
  },
  {
    id: 'ex-race', c: 'ex', t: 'Freezing a race window',
    b: 'If you can stop the kernel in the middle of a copy_from_user on a page you control, the race becomes deterministic. userfaultfd was the classic tool, but many distributions no longer let unprivileged users handle kernel faults with it, so FUSE-backed mmap pages often do the job instead.',
    k: 'A window a dozen instructions wide is still a window if you have a way to stop time.',
    src: 'userfaultfd FUSE race window kernel exploit',
  },
  {
    id: 'ex-modprobe', c: 'ex', t: 'Overwriting modprobe_path',
    b: 'When asked to execute a file in an unknown format, the kernel ran the program named in modprobe_path as root. A few bytes of kernel write that changed that string meant root. CONFIG_STATIC_USERMODEHELPER and recent kernel changes are closing this path.',
    k: 'A 4- to 8-byte write can be enough for root. Don’t throw away a weak primitive.',
    src: 'modprobe_path overwrite kernel exploit',
  },

  /* ---------- Windows ---------- */
  {
    id: 'wn-imp', c: 'wn', t: 'SeImpersonate means SYSTEM',
    b: 'Service accounts such as those for IIS and SQL Server hold SeImpersonatePrivilege. Make a SYSTEM process authenticate to your pipe or RPC endpoint and you can impersonate its token. The Potato family and PrintSpoofer all work this way.',
    k: 'A service-account shell with SeImpersonate is effectively SYSTEM.',
    src: 'PrintSpoofer SeImpersonatePrivilege potato',
  },
  {
    id: 'wn-junction', c: 'wn', t: 'Junctions plus object manager links',
    b: 'If a privileged service deletes or writes a file in a folder users can write to, turn that folder into a junction pointing at \\RPC Control and create a symbolic link there to the path you want. A standard user can do both steps.',
    code: `C:\\ProgramData\\App\\logs  →  \\RPC Control        (junction)
\\RPC Control\\app.old     →  C:\\Windows\\...\\target  (symlink)`,
    k: 'Privileged process + user-writable path = redirect candidate. Start with Process Monitor and look at paths.',
    src: 'symboliclink-testing-tools RPC Control junction',
  },
  {
    id: 'wn-configmsi', c: 'wn', t: 'From arbitrary delete to SYSTEM',
    b: 'Deleting any folder sounds weak but leads to privilege escalation. If you can delete C:\\Config.msi, the Windows Installer rollback folder, you can recreate it with a fake rollback script so that SYSTEM writes your file during an install rollback.',
    k: 'An arbitrary folder delete reaches SYSTEM code execution through the Config.msi technique.',
    src: 'Config.msi arbitrary folder delete to SYSTEM',
  },
  {
    id: 'wn-systemp', c: 'wn', t: 'SYSTEM has a different temp folder',
    b: 'On current Windows, GetTempPath2 called by a SYSTEM process returns C:\\Windows\\SystemTemp, which standard users cannot open. .NET Framework 4.8.1 moved to this API too, so the old “SYSTEM drops a file in C:\\Windows\\Temp” scenario is often gone.',
    k: 'The TEMP variable and GetTempPath2 can disagree. Measure; don’t assume.',
    src: 'GetTempPath2 SystemTemp',
  },
  {
    id: 'wn-ctl', c: 'wn', t: 'Taking an IOCTL code apart',
    b: 'CTL_CODE = (DeviceType<<16) | (Access<<14) | (Function<<2) | Method. The low two bits choose how buffers are passed. With METHOD_BUFFERED the I/O manager copies into SystemBuffer; with METHOD_NEITHER the driver receives raw user pointers and must probe them itself.',
    code: `0x222003
  DeviceType = 0x22    FILE_DEVICE_UNKNOWN
  Access     = 0       FILE_ANY_ACCESS
  Function   = 0x800
  Method     = 3       METHOD_NEITHER`,
    k: 'Method 3 with Access 0: any user hands the driver raw pointers.',
    src: 'CTL_CODE METHOD_NEITHER ProbeForRead',
  },
  {
    id: 'wn-dacl', c: 'wn', t: 'An open DACL is not reachability',
    b: 'A device object can grant Everyone access and still reject callers in its IRP_MJ_CREATE handler. The reverse happens too: a closed DACL reached through another device or link.',
    k: 'Check reachability by opening a handle as a standard user, not by reading ACLs.',
    src: 'device object security descriptor IRP_MJ_CREATE',
  },
  {
    id: 'wn-kaslr', c: 'wn', t: 'The kernel address leak got closed',
    b: 'NtQuerySystemInformation(SystemModuleInformation) was the standard KASLR bypass, handing out kernel module bases. Starting with Windows 11 24H2, such kernel addresses go only to callers holding SeDebugPrivilege.',
    k: 'An LPE chain on 24H2 and later needs its own address leak.',
    src: 'Windows 11 24H2 kernel address leak SeDebugPrivilege',
  },
  {
    id: 'wn-rpc', c: 'wn', t: 'RPC security callbacks',
    b: 'Separately from the endpoint ACL, an RPC interface can register a security callback with RpcServerRegisterIf2/3. With no callback, or with RPC_IF_ALLOW_CALLBACKS_WITH_NO_AUTH, unauthenticated clients can call its methods. Next, check whether each method impersonates the caller with RpcImpersonateClient.',
    k: 'A table of registration flags and callbacks shrinks the attack surface fast.',
    src: 'RpcServerRegisterIf3 security callback',
  },
  {
    id: 'wn-handle', c: 'wn', t: 'Leaked inherited handles',
    b: 'When a privileged process starts a low-privilege child with bInheritHandles = TRUE, every inheritable privileged handle (process, thread, file) goes with it. The child writes the privileged process’s memory or starts a thread in it, and that is the game.',
    k: 'Look for high-privilege objects in a low-privilege process’s handle table (handle.exe, Process Explorer).',
    src: 'leaked handle privilege escalation inherit',
  },

  /* ---------- Embedded / eCTF ---------- */
  {
    id: 'em-ectf', c: 'em', t: 'What eCTF is',
    b: 'MITRE’s yearly embedded security competition. In the first phase teams design and build secure firmware to a functional spec; in the second they attack other teams’ designs for flags. Recent themes were a medical device supply chain (2024) and a satellite TV decoder (2025), on the MAX78000FTHR board.',
    k: 'The design has to pass the functional tests and survive attackers who hold the board in their hands.',
    src: 'MITRE eCTF',
  },
  {
    id: 'em-glitch', c: 'em', t: 'The line a glitch aims for',
    b: 'Voltage, clock and EM glitches skip an instruction or corrupt a register. The best target is a security decision that hangs on a single branch.',
    code: `if (verify(sig) == OK) {   // this one compare
    boot();
}`,
    k: 'One compare and one branch: one pulse bypasses it.',
    src: 'voltage glitching ChipWhisperer',
  },
  {
    id: 'em-glitchdef', c: 'em', t: 'Glitch countermeasures',
    b: 'Replace 0/1 results with magic constants far apart in Hamming distance. Check the decision twice, in different forms. Put random delays in between so timing is hard to hit. Halt the moment the checks disagree.',
    code: `#define PASS 0xA53C5AC3u
#define FAIL 0x5AC3A53Cu       /* bitwise NOT of PASS */
volatile uint32_t ok = FAIL;
ok = verify(sig);              /* returns PASS or FAIL */
rand_delay();
if (ok != PASS) halt();
rand_delay();
if ((ok ^ PASS) != 0) halt();
boot();`,
    k: 'Countermeasures only raise the cost: make the attacker land several precise glitches, not one.',
    src: 'fault injection countermeasures double check',
  },
  {
    id: 'em-bellcore', c: 'em', t: 'One RSA-CRT fault factors N',
    b: 'If an RSA-CRT signature computation is corrupted on the mod p side only, a single faulty signature s′ factors N (the Bellcore attack, 1996).',
    code: `s′ ≡ s (mod q),  s′ ≢ s (mod p)
q = gcd(s′^e − m, N)`,
    k: 'Verify each signature with the public key before releasing it, and do it twice: the check is a glitch target too.',
    src: 'Bellcore RSA CRT fault attack',
  },
  {
    id: 'em-cpa', c: 'em', t: 'Correlation power analysis',
    b: 'The first-round AES S-box output is S(plaintext ⊕ key byte). For each of the 256 key-byte guesses, predict the Hamming weight and correlate it with the measured power traces: the right guess stands out. Bytes are independent, so 16 × 256 guesses recover the whole key.',
    k: 'Software AES without masking or shuffling falls to a few hundred to a few thousand traces.',
    src: 'correlation power analysis AES',
  },
  {
    id: 'em-nommu', c: 'em', t: 'Cortex-M has no MMU',
    b: 'On most Cortex-M parts address 0 is flash holding the vector table, so a NULL dereference reads a value instead of crashing. A stack that overflows into globals hits no guard page. You set up stack guard regions and execute-never SRAM with the MPU yourself.',
    k: 'Linux instincts (NULL crashes, stack overflow segfaults) do not apply.',
    src: 'Cortex-M MPU stack guard XN',
  },
  {
    id: 'em-debug', c: 'em', t: 'The debug port',
    b: 'An open SWD/JTAG port means flash dumps, register writes and single-stepping. Chips have read-out protection and debug locks, and some have been bypassed with glitches (STM32 RDP, nRF52 APPROTECT).',
    k: 'Keeping keys out of flash in plaintext comes before locking the debug port.',
    src: 'nRF52 APPROTECT bypass glitch',
  },
  {
    id: 'em-replay', c: 'em', t: 'Replay',
    b: 'Encrypt a message and MAC it, and an old valid message replayed verbatim still passes. Put a monotonic counter or a challenge from the other side inside what the MAC covers.',
    k: 'If the counter lives in flash, a power cut must not roll it back.',
    src: 'replay attack counter challenge response',
  },
  {
    id: 'em-fwupd', c: 'em', t: 'Firmware updates',
    b: 'Make sure the bytes you verified are the bytes you write. Verify chunks and then read them again to write, and they can change in between (TOCTOU). Leave the version outside the signed data and you can be downgraded to a vulnerable build.',
    k: 'Signed data = every byte written + version + target device.',
    src: 'firmware update rollback protection',
  },
  {
    id: 'em-len', c: 'em', t: 'The packet length field',
    b: 'Using a UART or radio packet’s length field directly as a memcpy length is still common in embedded code. Check both that it fits the buffer and that it matches the number of bytes actually received.',
    code: `memcpy(cmd.data, pkt + 4, pkt[2]);   // pkt[2] ≤ sizeof(cmd.data)?`,
    k: 'Start from every length field an attacker sends and follow it to a memcpy.',
    src: 'embedded protocol parser buffer overflow',
  },
  {
    id: 'em-keys', c: 'em', t: 'Where the keys come from',
    b: 'Put one secret in the build and share it across every device, and dumping one device breaks them all. Derive a key per device, KDF(master, device ID), and give each device only its own.',
    k: 'Design so that compromising one device compromises exactly one device.',
    src: 'per device key diversification KDF',
  },
  {
    id: 'em-rng', c: 'em', t: 'Randomness on a microcontroller',
    b: 'Keys or nonces from rand() or a time-based seed tend to repeat on every boot. Use a hardware TRNG if there is one; if not, gather entropy and seed a CSPRNG. This ties straight back to ECDSA nonce failures.',
    k: 'First test: boot the same device twice and see whether the nonce or key repeats.',
    src: 'embedded RNG entropy boot',
  },

  /* ---------- Quizzes ---------- */
  {
    id: 'q-errpath', c: 'ex', t: 'Where does this function break?',
    code: `void sess_close(struct sess *s) {
    kfree(s->buf);
    if (s->err)
        return;
    s->buf = NULL;
}`,
    a: 'On the error path. When s->err is set, it returns without clearing s->buf. Call sess_close again and it is a double free; use s->buf anywhere else and it is a UAF. Testing only the normal path never shows it.',
  },
  {
    id: 'q-samer', c: 'cr', t: 'Two ECDSA signatures have the same r. What can you do?',
    a: 'They used the same nonce (strictly, k or −k). Recover k = (z1−z2)/(s1−s2) and then d = (s1·k−z1)/r. Because of the sign, try both s1−s2 and s1+s2.',
  },
  {
    id: 'q-mul', c: 'ex', t: 'What happens when n = 0x10000001?',
    code: `uint32_t n  = ntohl(h->count);
uint32_t sz = n * 16;
item *v = malloc(sz);           // sizeof(item) == 16
for (uint32_t i = 0; i < n; i++)
    parse(&v[i]);`,
    a: '0x10000001 × 16 = 0x100000010, which keeps only its low 32 bits: sz = 16. Sixteen bytes are allocated and the loop runs more than 268 million times over the heap. Note that malloc(n * sizeof(item)) would not wrap on 64-bit, because the product is computed in size_t. Follow the types to the end.',
  },
  {
    id: 'q-ctl', c: 'wn', t: 'Decode IOCTL 0x903BC',
    a: 'DeviceType 0x9 (FILE_DEVICE_FILE_SYSTEM), Access 0 (FILE_ANY_ACCESS), Function 0xEF, Method 0 (METHOD_BUFFERED). A file-system control code with no access requirement: any user with a handle to the volume or file can send it.',
  },
  {
    id: 'q-pin', c: 'em', t: 'Find two problems',
    code: `bool check_pin(const char *in) {
    if (memcmp(in, stored_pin, 6) == 0)
        return true;
    return false;
}`,
    a: '(1) memcmp stops at the first mismatch, so response time reveals the PIN one digit at a time: use a constant-time compare. (2) The decision is one compare and one branch, so one glitch returns true: magic values, a double check, random delays. As a bonus there is no failure delay or attempt limit.',
  },
  {
    id: 'q-strncpy', c: 'ex', t: 'Is this copy safe?',
    code: `char name[16];
strncpy(name, user, sizeof(name));
printf("hi %s\\n", name);`,
    a: 'No. If user is 16 bytes or longer, strncpy writes no terminating NUL, and printf reads on into the stack past name, leaking memory. Set the last byte to 0 yourself or use snprintf.',
  },
  {
    id: 'q-lenext', c: 'cr', t: 'token = SHA256(SECRET ‖ "user=guest"). What can an attacker do?',
    a: 'Length extension. Guessing only the length of SECRET, they compute SHA256(SECRET ‖ "user=guest" ‖ pad ‖ "&admin=1") without knowing SECRET, a valid token. Switching to HMAC-SHA256 ends it.',
  },
  {
    id: 'q-ctrboot', c: 'em', t: 'A device restarts its AES-CTR counter at 0 on every boot. Why is that a problem?',
    a: 'The key is the same, so every reboot replays the same keystream. XOR a ciphertext from before a reboot with one from after and you get the XOR of the plaintexts (a two-time pad). Persist the counter in flash, or derive a fresh session key with a new nonce on each boot.',
  },
  {
    id: 'q-delete', c: 'wn', t: 'A SYSTEM service deletes C:\\ProgramData\\Vendor\\logs\\app.old every hour, and Users can write to logs. How far does this go?',
    a: 'Empty logs, turn it into a junction to \\RPC Control, and create \\RPC Control\\app.old as a symbolic link to the file you want gone: an arbitrary file delete as SYSTEM. Chain the Config.msi technique and it becomes SYSTEM code execution.',
  },
  {
    id: 'q-syslog', c: 'ex', t: 'msg comes from the network. What is the bug?',
    code: `syslog(LOG_INFO, msg);`,
    a: 'A format string. syslog treats its second argument as a printf format: %p leaks, %s crashes, and %n, if allowed, writes. Fix: syslog(LOG_INFO, "%s", msg).',
  },
  {
    id: 'q-verify', c: 'em', t: 'Where would one glitch bypass this signature check?',
    code: `int ok = ecdsa_verify(fw, sig);
if (!ok) { reset(); }
jump_to(fw);`,
    a: 'Skip the if (!ok) branch, or the call to reset(), and jump_to runs even though verification failed. The real problem is that execution falls through after the failure handling. Jump from inside the success-only path, and follow it with an infinite loop.',
  },
  {
    id: 'q-batchgcd', c: 'cr', t: 'You collected RSA public keys from 10,000 devices. What do you run first?',
    a: 'Pairwise gcds, done quickly with a product tree and remainder tree (batch GCD). If devices short on entropy shared a prime, those keys factor immediately.',
  },
  {
    id: 'q-tcache', c: 'ex', t: 'glibc 2.35: a UAF read of a freed chunk (the only entry in its tcache bin) gives fd = 0x55d1a2b3c. What did you learn?',
    a: 'As the only entry, its next is NULL, so the stored value is its own address >> 12. The chunk lives in page 0x55d1a2b3c000: a heap leak, and exactly the XOR key you need to forge other pointers.',
  },
];
