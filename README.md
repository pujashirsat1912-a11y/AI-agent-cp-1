# Real Estate AI Agent Engine (React + CSS)

npm install
npm run dev      # open the printed local URL
npm run build    # production build in dist/

Choose a CSV or Excel `.xlsx` file in the dashboard and click **Upload Leads to AI**. The browser
sends the original file as multipart form data in the `file` field to the n8n test webhook. The
webhook must return JSON with lead rows for the dashboard to update. Rows must include `loc`,
`location`, or `Campaign Name`; `summary`, `priceGroups`, `totals`, `priceCounts`, and grouped
`locations` can also be returned. Leads may be a flat `leads` array or nested under each
location's BHK groups. The dashboard maps available lead fields, filters using the response's
price-group keys, and derives missing summary and grouping data from the returned leads. Keep the
n8n workflow listening for test events while uploading.

To fetch leads from Google Sheets, enable **Get File from Google sheets** in the sidebar and click
the fetch button. The app sends `{"action":"google_sheets"}` to the existing n8n lead webhook URL,
which should route this action separately from file uploads and return JSON with `success: true`
and a `leads` array. A successful fetch replaces the current dashboard leads.

The dashboard includes a follow-up table for all leads. WhatsApp webhook responses are shown per
lead when returned response rows include a matching lead ID, phone number, or email; the overall
webhook message is shown in the sidebar.
