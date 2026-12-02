-- Performance indexes (additive, idempotent). No data changes.
CREATE INDEX IF NOT EXISTS "requests_receiveDate_idx" ON "requests"("receiveDate");
CREATE INDEX IF NOT EXISTS "requests_createdAt_idx" ON "requests"("createdAt");
CREATE INDEX IF NOT EXISTS "requests_assignedEmployeeId_idx" ON "requests"("assignedEmployeeId");
CREATE INDEX IF NOT EXISTS "requests_requestTypeId_idx" ON "requests"("requestTypeId");
CREATE INDEX IF NOT EXISTS "requests_status_receiveDate_idx" ON "requests"("status", "receiveDate");
CREATE INDEX IF NOT EXISTS "request_status_history_requestId_createdAt_idx" ON "request_status_history"("requestId", "createdAt");
CREATE INDEX IF NOT EXISTS "request_attachments_requestId_idx" ON "request_attachments"("requestId");
CREATE INDEX IF NOT EXISTS "notifications_userId_read_createdAt_idx" ON "notifications"("userId", "read", "createdAt");
CREATE INDEX IF NOT EXISTS "notifications_requestId_idx" ON "notifications"("requestId");
CREATE INDEX IF NOT EXISTS "whatsapp_message_logs_requestId_idx" ON "whatsapp_message_logs"("requestId");
CREATE INDEX IF NOT EXISTS "whatsapp_message_logs_createdAt_idx" ON "whatsapp_message_logs"("createdAt");
CREATE INDEX IF NOT EXISTS "whatsapp_message_logs_phoneNumber_idx" ON "whatsapp_message_logs"("phoneNumber");
CREATE INDEX IF NOT EXISTS "audit_logs_createdAt_idx" ON "audit_logs"("createdAt");
CREATE INDEX IF NOT EXISTS "audit_logs_userId_idx" ON "audit_logs"("userId");
CREATE INDEX IF NOT EXISTS "audit_logs_requestNumber_idx" ON "audit_logs"("requestNumber");
CREATE INDEX IF NOT EXISTS "customers_createdAt_idx" ON "customers"("createdAt");
CREATE INDEX IF NOT EXISTS "appointments_createdAt_idx" ON "appointments"("createdAt");
