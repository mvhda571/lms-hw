# KitobShop API

NestJS REST API for books and book reviews. Review listing is public, creating
a review requires a signed-in user, and deleting a review is restricted to
admins.

## Requirements

- Node.js 20.19+ (tested with Node.js 24)
- npm

## Install and run

```powershell
npm install
Copy-Item .env.example .env
# Set ADMIN_EMAIL, ADMIN_PASSWORD, and a private JWT_SECRET in .env.
npm run start:dev
```

The API listens on `http://localhost:3000`. Swagger UI is at
`http://localhost:3000/docs`; the API routes use the `/api` prefix. SQLite data
is stored in `kitobshop.sqlite` by default. `DATABASE_PATH` can override it.
The development database schema is synchronized on startup.

Set these variables in `.env` before starting:

| Variable | Required | Description |
| --- | --- | --- |
| `JWT_SECRET` | Yes outside local development | Secret used to sign access tokens. Use a long, random value. |
| `ADMIN_EMAIL` | To seed an admin | Email for the first admin account. |
| `ADMIN_PASSWORD` | To seed an admin | Password for the first admin account (at least 8 characters). |
| `PORT` | No | HTTP port; defaults to `3000`. |
| `DATABASE_PATH` | No | SQLite file path; defaults to `kitobshop.sqlite`. |

Set both admin variables together. On first startup, the app creates that
account with the `ADMIN` role. It never silently promotes an existing regular
account. Keep `.env` and the SQLite database out of version control.

## API flow

1. Register a regular account: `POST /api/auth/register`.
2. Log in: `POST /api/auth/login`; copy `accessToken`.
3. In Swagger, click **Authorize** and enter `Bearer <accessToken>`.
4. An admin creates a book with `POST /api/books`.
5. Any authenticated user creates a review with `POST /api/review`.
6. Anyone can list reviews with `GET /api/review`.
7. Only an admin can delete one with `DELETE /api/review/{id}`.

Review request example:

```json
{
  "text": "Juda qiziqarli kitob.",
  "rating": 5,
  "bookId": 1
}
```

Ratings must be integers from 1 to 5. A review has a required ManyToOne
relationship to its book (and its author). Public review responses include
the book details, but never expose password hashes or private account data.

## Required authorization checks

Run the app with an admin account configured, create a book and a review, and
then use Swagger's **Try it out**:

| Request | Expected response | Swagger screenshot |
| --- | --- | --- |
| `POST /api/review` with no bearer token | `401 Unauthorized` | [swagger-post-401.png](./screenshots/swagger-post-401.png) |
| `DELETE /api/review/{id}` with a regular user's token | `403 Forbidden` | [swagger-user-delete-403.png](./screenshots/swagger-user-delete-403.png) |
| `DELETE /api/review/{id}` with an admin's token | `200 OK` | [swagger-admin-delete-200.png](./screenshots/swagger-admin-delete-200.png) |

## Validation

```powershell
npm run build
npm test
npm run lint
```

## Agent prompt used

> KitobShop loyihasiga NestJS yordamida kitob sharhlari modulini qo‘sh. Review
> modeli `text`, 1–5 oralig‘idagi `rating` va Book bilan majburiy ManyToOne
> bog‘lanishga ega bo‘lsin. `GET /review` hammaga ochiq bo‘lsin; `POST /review`
> faqat tizimga kirgan foydalanuvchiga ruxsat bersin; `DELETE /review/:id` faqat
> ADMIN roliga ruxsat bersin. JWT autentifikatsiya, rol nazorati, DTO
> validatsiyasi, Swagger hujjatlari va ishlatish yo‘riqnomasini tayyorla.
> Swagger orqali tokensiz POST 401, oddiy foydalanuvchi DELETE 403, ADMIN
> DELETE 200 qaytarishini tekshir. Uchta natija skrinshoti uchun joy ajrat va
> tekshiruvni README’da yoz.

## GitHub

Repository: https://github.com/mvhda571/lms-hw
