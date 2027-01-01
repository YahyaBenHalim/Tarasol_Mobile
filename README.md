# تطبيق تراسل (Tarasol Mobile)

تطبيق جوال مستقل لنظام **تراسل — الاتصالات والمراسلات الإدارية والأرشفة الإلكترونية**، مبني بتقنيات **React + TypeScript + Tailwind CSS + Capacitor 8** لدعم **Android** و **iOS**.

## الهوية البصرية
- **الأساسي (Deep Navy):** `#1B355A`
- **التمييز الذهبي (Burnished Gold):** `#B8963E`
- **الثانوي الدافئ (Warm Bronze):** `#7D6350`
- **الخط المعتمد:** `IBM Plex Sans Arabic` (دعم كامل للعربية RTL)

## الشاشات والخدمات
- تسجيل الدخول والمصادقة البيومترية (`LoginScreen`)
- لوحة المعلومات ومؤشرات الأداء (`DashboardScreen`)
- إدارة التراسل: الوارد، الصادر، البحث، وتصفية الجهات (`CorrespondenceScreen`)
- إنشاء / رد / إحالة خطاب مع الرقم الإشاري الآلي والصيغة الرسمية و`OCR` (`ComposeModal`)
- عارض الوثائق ومعاينة الطباعة `A4` مع الباركود و`QR` والتوقيع والختم (`DocumentViewerSheet`)
- الأرشيف الإلكتروني المصنف (`ArchiveScreen`)
- الرقابة والمتابعة: الإحصائيات، وضع التدقيق `Audit`، والتتبع الزمني `Tracking` (`SupervisionScreen`)
- إعدادات الطباعة ومصفوفة قواعد التراسل (`SettingsScreen`)
- المساعد الصوتي الذكي «المتكلم» (`VoiceAssistantSheet`)

## التشغيل وبناء التطبيق

```bash
npm install
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
```

لتجهيز نسخة **iOS** (على macOS + Xcode):
```bash
npm install @capacitor/ios
npx cap add ios
npx cap sync ios
```
