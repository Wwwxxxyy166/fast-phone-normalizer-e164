# fast-phone-normalizer-e164

Fast Node 22 phone normalizer: messy international numbers in, E.164
(or INVALID) out, following the brief's seven steps exactly — extension
tails, noise characters, +/00/011 prefixes, the 46 calling codes with
their trunk prefixes and national lengths, Italy keeping its zero.
One scan per line, bit-mask length checks; 52,000 lines in ~0.2s locally.
Reads the one file in `/input`, writes the matching file in `/output`.
Run: `node main.ts`. https://make.fun

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/Wwwxxxyy166/fast-phone-normalizer-e164/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/Wwwxxxyy166/fast-phone-normalizer-e164/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
