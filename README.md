# Time-Off Microservice

This project is a take-home implementation of a time-off service for ReadyOn.  
ReadyOn is the employee-facing system, but HCM is still treated as the balance source of truth.

The service is built to:
- sync balances from HCM,
- allow employees to submit time-off requests,
- reject invalid or over-limit requests early,
- stay defensive when HCM data changes outside ReadyOn.

## Stack

- NestJS (TypeScript)
- SQLite with TypeORM
- Jest + Supertest (e2e tests)

## Getting Started

```bash
npm install
npm run start:dev
```

By default, the API runs on `http://localhost:3000`.

## Main Endpoints

- `POST /balances/sync`  
  Replaces local balances with a full batch payload from HCM.

- `GET /balances/:employeeId/:locationId`  
  Returns the current local balance for that employee/location pair.

- `POST /requests`  
  Creates a time-off request if both local checks and HCM reservation pass.

- `POST /mock-hcm/balance`  
  Test helper endpoint to simulate external HCM balance changes.

- `GET /mock-hcm/balance?employeeId=...&locationId=...`  
  Reads mock HCM balance for verification.

## Run Tests

```bash
npm run test:e2e
npm run test:cov
```

## Files Included For Review

- `TRD.md` - technical design and trade-off analysis
- `src/` - application code
- `test/` - end-to-end test cases

## Packaging For Submission

Please upload only one zip file, and do not include `node_modules`.

PowerShell example:

```powershell
cd C:\Users\shari
Remove-Item -Recurse -Force .\time-off-microservice\node_modules
Compress-Archive -Path .\time-off-microservice\* -DestinationPath .\time-off-microservice.zip
```
