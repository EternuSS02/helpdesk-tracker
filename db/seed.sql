INSERT INTO "Requests" ("Title", "Description", "Category", "Priority", "Status", "RequestedBy", "CreatedAt")
SELECT
    'Test request #' || g,
    'Generated for performance testing.',
    (ARRAY['Hardware', 'Printer', 'Software', 'Website', 'Other'])[floor(random() * 5 + 1)::int],
    (ARRAY['Low', 'Normal', 'High', 'Urgent'])[floor(random() * 4 + 1)::int],
    (ARRAY['New', 'InProgress', 'WaitingForVendor', 'Resolved', 'Closed'])[floor(random() * 5 + 1)::int],
    'Seed',
    now() - random() * interval '365 days'
FROM generate_series(1, 50000) AS g;

UPDATE "Requests"
SET "ClosedAt" = LEAST("CreatedAt" + random() * interval '10 days', now())
WHERE "Status" IN ('Resolved', 'Closed') AND "ClosedAt" IS NULL;