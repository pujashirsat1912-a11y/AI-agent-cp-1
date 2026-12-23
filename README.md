# Real Estate CRM Dashboard

Install dependencies with `npm install`, start the app with `npm run dev`, and create a
production build with `npm run build`.

The dashboard derives its KPIs, charts, location summaries, and lead tables from the records
returned by the existing n8n integrations. Upload supports CSV and Excel `.xlsx` files and sends
the selected file as multipart form data in the `file` field to the existing upload webhook.

To fetch records from Google Sheets, enable **Get File from Google sheets** and select **Get Leads
from Google Sheets**. The app sends `action=google_sheets` to the existing n8n lead webhook;
configure the workflow to route that action to the Google Sheets fetch path. Spreadsheet and sheet
selection remain managed in n8n because the current workflow does not provide selection metadata.
No Google credentials or tokens are exposed in the frontend.

Follow-up rows display WhatsApp responses when returned data matches a lead by ID, phone, or email.
Hover or focus the follow-up card to preview the table, or select it to open the full table.

The **Live WhatsApp replies** panel polls the production n8n lead webhook every five seconds using
`POST` with `{ "action": "get_replies" }`. The endpoint must allow browser requests from this app
(CORS) and return a JSON array of reply objects with `phone`, `type`, `text`, and `time` fields. A
top-level `replies`, `body`, or `data` array is also supported.
