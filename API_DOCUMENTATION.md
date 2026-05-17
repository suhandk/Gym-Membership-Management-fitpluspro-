# API Documentation

Base URL: `http://localhost:5000/api`

All routes except `/auth/login` and `/health` require:

```text
Authorization: Bearer <jwt>
```

## Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/auth/register` | Register a gym tenant and first admin user |
| POST | `/auth/login` | Login with `gym_id`, username, and password |
| GET | `/auth/me` | Return current admin user |

JWT payload includes:

```json
{
  "user_id": "...",
  "gym_id": "gym001",
  "role": "admin"
}
```

All protected endpoints are automatically scoped by the authenticated `gym_id`.

## Members

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/members?search=&status=&gender=&plan=&page=&limit=` | List members with search and filtering |
| POST | `/members` | Create member |
| GET | `/members/:id` | Get member details |
| PUT | `/members/:id` | Update member |
| DELETE | `/members/:id` | Delete member |
| POST | `/members/:id/renew` | Renew membership and create payment |
| GET | `/members/:id/qr` | Generate QR payload for check-in |

## Membership Plans

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/membership-plans` | List plans |
| POST | `/membership-plans` | Create plan |
| PUT | `/membership-plans/:id` | Update plan |
| DELETE | `/membership-plans/:id` | Delete plan |

## Attendance

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/attendance?memberId=&date=&limit=` | List attendance records |
| POST | `/attendance` | Create attendance record |
| POST | `/attendance/check-in` | Check member in |
| PATCH | `/attendance/:id/check-out` | Check member out and calculate duration |
| DELETE | `/attendance/:id` | Delete attendance record |

## Trainers

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/trainers` | List trainers |
| POST | `/trainers` | Create trainer |
| PUT | `/trainers/:id` | Update trainer |
| DELETE | `/trainers/:id` | Delete trainer |

## Payments

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/payments?status=&memberId=` | List payments |
| POST | `/payments` | Create payment |
| PUT | `/payments/:id` | Update payment |
| DELETE | `/payments/:id` | Delete payment |
| GET | `/payments/due-alerts` | Members due for renewal |
| GET | `/payments/export/csv` | Export payment history as CSV |
| GET | `/payments/:id/invoice` | Download PDF invoice |
| POST | `/payments/reminders/:memberId` | Simulate email reminder |

## Dashboard

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/dashboard/summary` | KPI cards, recent activity, live attendance |
| GET | `/dashboard/analytics` | Revenue, attendance, membership, and status chart data |
