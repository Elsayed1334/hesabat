# اختبارات العزل والهجرة (Firestore Emulator — مفيش أي اتصال بالإنتاج)

بيئة الاختبار بتشتغل محليًا بالكامل: محاكي Firestore + محاكي Auth على مشروع وهمي `demo-sanad`.

## التشغيل
```
npm i firebase-tools@13        # Java 11 كفاية مع النسخة دي
cd tests && cp firebase.emulator.json ../firebase.json   # أو شغّل من الفولدر اللي فيه firebase.json
firebase emulators:start --only firestore,auth --project demo-sanad
python3 rules_isolation_test_emu.py      # 29 فحص عزل وصلاحيات
node migration_restore_test.js           # هجرة متقطوعة + استرجاع نسخة احتياطية
```
النتيجة المتوقعة: `PASS=29 FAIL=0`، والهجرة والاسترجاع بإجمالي مطابق قبل وبعد.
