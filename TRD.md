# Technical Requirements Document (TRD)

## 1) Context

ReadyOn is the main UI where employees request time off, but HCM is the system of record for balances and valid dimensions.  
Because balances can change in HCM without going through ReadyOn, this service has to be both responsive and defensive.

## 2) Goal

Build a backend microservice that:
- manages time-off request creation,
- keeps local balances in sync from HCM batch updates,
- prevents invalid approvals when balance data is stale or inconsistent.

## 3) Key Risks

1. **Split-brain approval risk**  
   Local system might approve while HCM rejects.
2. **Out-of-band updates**  
   Anniversary/yearly refreshes can change balances directly in HCM.
3. **Invalid dimensions**  
   Employee/location combinations can be missing or no longer valid.
4. **User experience pressure**  
   Employees and managers expect quick, clear responses.

## 4) Requirements

### Functional

- Accept full-batch balance sync from HCM.
- Return balance by employee and location.
- Create request only after local validation and HCM reservation.
- Provide mock HCM endpoints to simulate integration behavior in tests.

### Non-functional

- Predictable behavior with SQLite persistence.
- Input validation on all write endpoints.
- Automated test coverage for happy paths and failures.

## 5) Proposed Design

### Components

- **API**: NestJS REST controllers
- **Persistence**: SQLite + TypeORM
- **Balance model**: `employeeId + locationId + availableDays`
- **Request model**: request metadata + status
- **Mock HCM service**: in-memory simulation of HCM checks and external changes

### Core flows

**A. Batch sync**
1. Receive full balance corpus.
2. Replace local balance table in one operation.
3. Update mock HCM store for parity in integration tests.

**B. Create request**
1. Validate payload.
2. Validate local balance first (fast failure).
3. Reserve in HCM (defensive check).
4. Save request and decrement local balance transactionally.

## 6) Alternatives Considered

1. **Async event-driven reconciliation (outbox pattern)**  
   Better long-term scalability, but too heavy for take-home scope.

2. **No local balances, HCM-only checks**  
   Strong consistency, but slower user response and weaker resilience.

3. **Chosen approach: local cache + sync + HCM reservation**  
   Balanced for this assignment: fast UX with defensive integrity checks.

## 7) Test Plan

### E2E scenarios implemented

- Sync batch balances successfully.
- Read synced balance.
- Approve valid request and decrement balance.
- Reject request with insufficient local balance.
- Reject when HCM state changed externally and no longer allows request.

### Regression guard

- `npm run test:e2e` for behavior.
- `npm run test:cov` for coverage output.

## 8) Future Work

- Add idempotency key support on request creation.
- Add manager approval workflow states.
- Add scheduled reconciliation job between HCM and local snapshots.
- Add optimistic locking/versioning for concurrent updates.
