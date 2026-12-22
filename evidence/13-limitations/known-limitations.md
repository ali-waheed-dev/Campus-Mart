# Known limitations

- Ordering is based on campus pickup reservations; payment is collected with the vendor during pickup. No payment gateway was established in this collection.
- Lighthouse scores, runtime SQL query counts, route-specific compressed JavaScript sizes and comparative performance measurements were not collected.
- The reservation concurrency suite was not run against production because it writes fixtures. Use a dedicated isolated test database for that suite.
- The historical build output has no recorded process exit code. Lint currently reports one error and six warnings; see the test log.
- Deployment topology and external image storage were not independently verified.
- Security audit evidence was not collected.

