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
