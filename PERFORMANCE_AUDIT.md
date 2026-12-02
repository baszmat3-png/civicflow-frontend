# تدقيق الأداء (speed-engineer) — civicflow

المستوى المفترض: S/M (مئات إلى بضعة آلاف من الطلبات، Postgres مجاني على Render).

## ما طُبّق في هذا الفرع (آمن، دون تغيير سلوك)
- فهارس جديدة (migration idempotent): requests(receiveDate, createdAt, assignedEmployeeId, requestTypeId, status+receiveDate), request_status_history(requestId, createdAt), request_attachments(requestId), notifications(userId, read, createdAt), whatsapp_message_logs(requestId, createdAt, phoneNumber), audit_logs(createdAt, userId, requestNumber), customers/appointments(createdAt).
- متوسط التقييمات يُحسب في قاعدة البيانات (aggregate) بدل جلب كل الصفوف.

## ملاحظات لم تُطبّق (تحتاج قرارك/اختبار)
1. ministry.controller: قائمة الوزارات تجلب كل طلبات كل وزارة (include requests) لحساب العدّادات → الأفضل groupBy.
2. appointment/registry/rating lists و report.controller و customer export بلا ترقيم (take) → تُحمّل كاملة؛ تحتاج ترقيماً في الواجهة أيضاً.
3. البحث بـ contains/insensitive على عدة أعمدة لا يستفيد من فهارس عادية (يحتاج pg_trgm عند كِبَر البيانات).
4. لا يوجد ضغط gzip (compression) — يلزم تثبيت الحزمة (npm غير متاح في بيئة العمل هنا).
5. الملفات تُخزَّن كبايتات في قاعدة البيانات (file_data_bytes) → يُفضّل تخزين خارجي لاحقاً.
6. Render المجاني ينام: التحميل الأول بطيء (يُخفَّف بالـ keep-warm الموجود).
