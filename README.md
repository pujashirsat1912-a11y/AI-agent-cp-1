# Hospital Dashboard (Node.js + Excel)

## Run
1. Install Node.js (LTS version) from nodejs.org
2. Open a terminal in this folder:
       npm install
       npm start
3. Open http://localhost:3000

To start with NO sample patients, delete the `data` folder and run `node src/index.js --empty`.

## Logins (change them in the Admin panel on day one)
| Role      | Username  | Password |
|-----------|-----------|----------|
| Admin     | admin     | admin123 |
| Reception | reception | recep123 |
| Dr. Mule  | mule      | mule123  |

## Daily use
- Phone rings: reception fills "New call / book appointment".
- Calls written in Excel: download the template, fill it (dates as YYYY-MM-DD, time as HH:MM), upload it.
- Doctor logs in, sees only their own patients and marks Visited / No-show.
- "Last 30 days" shows the month; "Download Excel" saves the dates selected.

## Data
Everything is stored in `data/hospital.xlsx`. Older records are kept, not deleted.
- Back it up daily (copy the file).
- Do not open or edit it while the app is running; use Download Excel instead.

## Before real use
This is a starter for one computer or a trusted office network. It uses plain HTTP, so do not put it
on the internet without HTTPS. Patient details are private: limit who can use the computer.

## Project structure
    src/index.js          start point
    src/app.js            Express setup
    src/config/           port, file paths, status list
    src/models/           Excel storage, users, doctors, appointments, sample data
    src/routes/           login, appointments, Excel, admin APIs
    src/middleware/       login check, error handling
    src/utils/            date and Excel helpers
    public/               screens (HTML, CSS, JavaScript)
    data/                 hospital.xlsx (created on first run)
    node_modules/         created by npm install
