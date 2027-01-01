-- =============================================================================
-- نظام تراسل (Tarasol) - جداول قاعدة البيانات الإنتاجية (MySQL / cPanel)
-- متكامل مع مخطط منظومة المنهل الموحدة (almanhal_production_schema.sql)
-- الترميز: utf8mb4 / utf8mb4_unicode_ci
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 1. جدول عدادات الرقم الإشاري الآلي
CREATE TABLE IF NOT EXISTS `tarasol_counters` (
  `year_short` CHAR(2) NOT NULL PRIMARY KEY,
  `last_value` INT UNSIGNED NOT NULL DEFAULT 200,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `tarasol_counters` (`year_short`, `last_value`) VALUES ('26', 210), ('27', 1);

-- 2. جدول المراسلات والخطابات الرسمية
CREATE TABLE IF NOT EXISTS `tarasol_documents` (
  `id` VARCHAR(50) PRIMARY KEY,
  `reference_number` VARCHAR(64) NOT NULL UNIQUE,
  `subject` VARCHAR(300) NOT NULL,
  `doc_date` DATE NOT NULL,
  `from_unit` VARCHAR(180) NOT NULL,
  `to_unit` VARCHAR(255) NOT NULL,
  `doc_type` ENUM('incoming', 'outgoing') NOT NULL DEFAULT 'outgoing',
  `security_level` ENUM('عادي', 'هام', 'سري', 'سري للغاية') NOT NULL DEFAULT 'عادي',
  `priority` ENUM('normal', 'urgent') NOT NULL DEFAULT 'normal',
  `status` ENUM('active', 'archived', 'pending') NOT NULL DEFAULT 'active',
  `has_digital_signature` TINYINT(1) NOT NULL DEFAULT 1,
  `recipients_header` TEXT NULL,
  `attachment_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `attachment_name` VARCHAR(255) NULL,
  `is_tracked` TINYINT(1) NOT NULL DEFAULT 0,
  `keywords_json` JSON NULL,
  `content_html` LONGTEXT NULL,
  `cc_recipients_json` JSON NULL,
  `ocr_text` LONGTEXT NULL,
  `related_document_id` VARCHAR(50) NULL,
  `print_settings_json` JSON NULL,
  `created_by_user_id` INT UNSIGNED NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_tarasol_type_date` (`doc_type`, `doc_date`),
  INDEX `idx_tarasol_security` (`security_level`, `priority`),
  INDEX `idx_tarasol_tracked` (`is_tracked`),
  INDEX `idx_tarasol_related` (`related_document_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. جدول سجل تتبع المعاملات والإجراءات (Timeline)
CREATE TABLE IF NOT EXISTS `tarasol_tracking_history` (
  `id` VARCHAR(50) PRIMARY KEY,
  `document_id` VARCHAR(50) NOT NULL,
  `action_type` ENUM('reply', 'attachment', 'status_change', 'view') NOT NULL DEFAULT 'status_change',
  `actor_name` VARCHAR(150) NOT NULL,
  `details` TEXT NOT NULL,
  `action_date` VARCHAR(32) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`document_id`) REFERENCES `tarasol_documents` (`id`) ON DELETE CASCADE,
  INDEX `idx_tracking_doc` (`document_id`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. جدول مصفوفة قواعد التراسل والتوجيه الإداري
CREATE TABLE IF NOT EXISTS `tarasol_correspondence_rules` (
  `id` VARCHAR(50) PRIMARY KEY,
  `from_type` VARCHAR(60) NOT NULL,
  `to_type` VARCHAR(60) NOT NULL,
  `description` VARCHAR(300) NOT NULL,
  `allowed` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. جدول إعدادات الطباعة والتوقيع والختم الافتراضية
CREATE TABLE IF NOT EXISTS `tarasol_settings` (
  `setting_key` VARCHAR(60) PRIMARY KEY,
  `setting_json` LONGTEXT NOT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
