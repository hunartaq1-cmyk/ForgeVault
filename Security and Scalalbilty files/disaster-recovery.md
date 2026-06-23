# Disaster Recovery & Backup Strategy — Issues & Solutions
> Sources: Veeam, Acronis, SentinelOne, TechTarget, Rubrik, DataCamp, Splunk, N2WS, EkolSoft, Medium (Thilina Ashen Gamage)
> Last updated: Session 2

---

## No Defined RTO and RPO

**Problem:** Your team doesn't know how long the site can be down (RTO) or how much data loss is acceptable (RPO). Without these numbers, you have no target to design your backup and recovery systems toward. If your DB crashes right now — how long until you're back? Nobody knows.

**Solutions:**
1. **RTO (Recovery Time Objective):** Maximum acceptable downtime. If your site makes $10,000/hour, an RTO of 4 hours is $40,000 in lost revenue — use that to justify recovery infrastructure costs.
2. **RPO (Recovery Point Objective):** Maximum acceptable data loss measured in time. RPO of 1 hour means you can afford to lose up to 1 hour of transactions if your DB crashes.
3. Define tiers based on business impact:
   - Tier 1 (critical): RTO < 15 minutes, RPO < 5 minutes — requires hot standby
   - Tier 2 (important): RTO < 4 hours, RPO < 1 hour — requires warm standby
   - Tier 3 (non-critical): RTO < 24 hours, RPO < 24 hours — cold backup is sufficient
4. Get business sign-off on RTO/RPO numbers — they dictate infrastructure cost and must be a business decision.
5. Test your actual recovery time regularly — measured RTO is almost always longer than assumed RTO.

---

## Backups Never Tested (The Biggest Backup Mistake)

**Problem:** You have backups. You've never restored from them. The backup process has been silently failing for 3 months. The backup file is corrupt. The backup doesn't include a critical database table. You only find out during an actual disaster. "Untested backups are not backups — they're a false sense of security."

**Solutions:**
1. **Restore from backup on a schedule** — monthly at minimum, weekly for critical systems. Automated restore tests are better.
2. Validate restored data: check record counts, compare checksums, run a smoke test against the restored database.
3. Document the exact restore procedure step-by-step. Run a chaos drill: someone who wasn't involved in setting up the backups follows the runbook from scratch.
4. Test partial restores too — can you restore a single table without restoring the entire database?
5. Alert immediately when a backup job fails — don't find out the backup was broken when you need it.

---

## Database Backups Without Transaction Log Backups

**Problem:** You take a full database backup once daily at 2am. Your DB crashes at 1:59am. You lose 23 hours and 59 minutes of data. For any application with real users, this is catastrophic. Point-in-time recovery requires continuous log backups, not just snapshots.

**Solutions:**
1. **Full backup** (daily or weekly) + **incremental backup** (every 1–6 hours) + **WAL/transaction log backup** (every 5–15 minutes) = point-in-time recovery down to minutes.
2. PostgreSQL: enable WAL archiving with `archive_command` to continuously ship logs to S3.
3. MySQL: enable binary logging (`log_bin`) and ship binlogs to S3 every 5–15 minutes.
4. Use managed database services (AWS RDS, Supabase, PlanetScale, Neon) — they handle automated backups and point-in-time recovery by default.
5. For AWS RDS: enable automated backups with 7–35 day retention. Enable Multi-AZ for synchronous replication and sub-minute failover.

---

## Backups Stored in the Same Location as Production

**Problem:** Backups are stored on the same server, same region, or same AWS account as production. A single failure event (ransomware, account compromise, region outage, accidental deletion) destroys both production and backups simultaneously.

**Solutions:**
1. Follow the **3-2-1 backup rule:**
   - **3** copies of data
   - **2** different storage media/services
   - **1** copy offsite/geographically separate
2. For cloud apps: replicate backups to a different AWS region, different GCP project, or a different cloud provider entirely.
3. Use a separate AWS account for backup storage with strict access controls — even if production is compromised, the backup account is untouched.
4. Enable S3 Object Lock (Write-Once-Read-Many / WORM) on backup buckets to prevent deletion even by administrators — critical for ransomware protection.
5. Enable versioning on S3 backup buckets — lets you recover from accidental overwrites.

---

## No Disaster Recovery Strategy (Just Hoping It Doesn't Happen)

**Problem:** No documented DR plan exists. When disaster strikes, decisions are made under panic. The wrong person is trying to restore the database at 3am with no runbook. Each minute of confusion extends downtime.

**Solutions:**
1. **Document your DR runbook** before disaster happens: step-by-step instructions for each failure scenario.
2. Common scenarios to document: DB failure (how to promote a replica), server failure (how to redeploy from scratch), data corruption (how to restore from backup), full region outage (how to failover to secondary region), account compromise (how to revoke credentials and restore).
3. Use **AWS DR strategies** (from cheapest to most robust):
   - **Backup and Restore** (cheapest): restore from S3 backup. RTO: hours. RPO: backup frequency.
   - **Pilot Light**: minimal replica of core infrastructure always running. RTO: 10–30 min.
   - **Warm Standby**: scaled-down but fully functional copy always running. RTO: minutes.
   - **Multi-Site Active/Active**: full production runs in 2+ regions simultaneously. RTO: near zero. Most expensive.
4. Conduct a DR drill annually — simulate a disaster in a staging environment and execute the runbook.

---

## No Database Replication / Single Point of Failure

**Problem:** One database server handles everything. It crashes. The site is completely down until it's restored. No read replicas, no standby, no failover. A single hardware failure = total data loss risk.

**Solutions:**
1. Enable synchronous replication (streaming replication in PostgreSQL, Group Replication in MySQL) with at least one standby replica in a different availability zone.
2. Use managed database services with built-in Multi-AZ: AWS RDS Multi-AZ, Supabase (built-in replication), PlanetScale (global replication).
3. Configure automatic failover — when primary fails, standby is promoted automatically without manual intervention.
4. Use read replicas to distribute read traffic — reduces load on primary and provides a warm standby.
5. Test failover regularly: deliberately promote the standby and verify the application reconnects automatically.

---

## No Runbook for Common Incidents

**Problem:** On-call engineer gets paged at 3am. They've never seen this failure before. No documentation. They spend 2 hours figuring out how to restart the service before finding the right command. Downtime extends unnecessarily.

**Solutions:**
1. Write a runbook for every recurring incident type: how to restart a crashed worker process, how to clear a stuck queue, how to roll back a bad deployment, how to restore the DB, how to rotate compromised credentials.
2. Runbook format: Symptoms → Diagnosis steps → Resolution steps → Escalation path.
3. Store runbooks where on-call engineers can access them even when the main site is down (Notion, Confluence, a static site, printed binder).
4. Review and update runbooks after every incident — the recovery steps you used during the actual incident are the most accurate documentation.
5. Include "known false alarms" in runbooks — alerts that fire for benign reasons, so engineers don't panic unnecessarily.

---

## No Incident Post-Mortem Process

**Problem:** An incident happens, gets resolved, and everyone moves on. The same root cause causes another incident three months later. No learning occurs because there's no structured review process.

**Solutions:**
1. Write a **blameless post-mortem** within 48 hours of every significant incident.
2. Post-mortem template: Timeline of events, Root cause (the actual system failure, not "human error"), Contributing factors, Impact (duration, users affected, revenue lost), Remediation actions (what's being done to prevent recurrence), Action items with owners and deadlines.
3. "Blameless" means: you're fixing systems, not punishing people. People make mistakes — systems should make mistakes safe.
4. Track action items from post-mortems to completion — untracked action items are where repeat incidents come from.
5. Share post-mortems internally — they're valuable learning documents for the entire team.

---

## No Monitoring During and After Recovery

**Problem:** You restore from backup and declare success. But the restored database has stale connections, the cache still serves stale data, and half the background jobs are stuck. The site appears up but is silently broken in ways users discover over the next hour.

**Solutions:**
1. After any restore or recovery: run a comprehensive smoke test checklist — authentication, core features, payments, API responses.
2. Monitor closely for 2–4 hours after recovery: error rates, response times, queue depths, cache hit rates.
3. Flush caches after a DB restore — they may contain data inconsistent with the restored state.
4. Drain and restart background job workers after a restore — in-progress jobs may be based on pre-restore data.
5. Notify users proactively if recent data may have been lost — "Due to a technical issue, changes made between 2pm and 3pm may not have been saved."

---
