# Bundle evidence

Existing `.next/static/chunks` files were inventoried by uncompressed file size using PowerShell; see `bundle-output.txt`. The largest files are not necessarily loaded on every route. The existing Next.js build output does not report per-route First Load JS or compressed sizes. No analyzer was installed and no before/after comparison was measured.

