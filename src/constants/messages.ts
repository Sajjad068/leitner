export const CLOZE_ERRORS = {
  emptyText: 'متن کارت جای‌خالی نمی‌تواند خالی باشد.',
  strayClosingBracket: 'علامت ]] بدون [[ متناظر وجود دارد.',
  unclosedOpeningBracket: 'جای‌خالی با [[ باز شده ولی با ]] بسته نشده است.',
  nestedBrackets: 'جای‌خالی تودرتو مجاز نیست.',
  emptyBlank: 'متن داخل جای‌خالی نمی‌تواند خالی باشد.',
  noBlanksFound: 'متن باید حداقل یک جای‌خالی به شکل [[عبارت]] داشته باشد.',
};

export const IMPORT_ERRORS = {
  invalidJson: 'فایل JSON معتبر نیست و قابل خواندن نبود.',
  invalidRoot: 'ساختار فایل JSON نامعتبر است.',
  unsupportedVersion: 'نسخه یا زمان خروجی فایل پشتیبانی نمی‌شود.',
  missingCollections: 'فهرست مجموعه‌ها یا کارت‌ها در فایل ناقص است.',
  invalidDeck: 'یکی از مجموعه‌های داخل فایل نامعتبر است.',
  duplicateDeck: 'شناسه یا نام مجموعه تکراری در فایل وجود دارد.',
  invalidClozeGroup: 'یکی از گروه‌های جای‌خالی داخل فایل نامعتبر است.',
  invalidFlashcard: 'یکی از فلش‌کارت‌های داخل فایل نامعتبر است.',
  invalidClozeReference: 'ارجاع کارت به گروه جای‌خالی نامعتبر است.',
};

export const STORAGE_MESSAGES = {
  corruptedRecovered:
    'بخشی از داده‌های ذخیره‌شده خراب یا ناقص بود؛ نسخه خام در کلید پشتیبان ذخیره شد و مقادیر معتبر بازیابی شدند.',
  saveFailed:
    'ذخیره تغییرات در حافظه مرورگر انجام نشد. لطفاً فضای ذخیره‌سازی مرورگر را بررسی کنید.',
};

export const DECK_ERRORS = {
  emptyName: 'نام مجموعه نمی‌تواند خالی باشد.',
  duplicateName: 'مجموعه‌ای با این نام از قبل وجود دارد.',
};

export const CARD_ERRORS = {
  emptyQuestion: 'متن سؤال نمی‌تواند خالی باشد.',
  emptyAnswer: 'متن پاسخ نمی‌تواند خالی باشد.',
};
