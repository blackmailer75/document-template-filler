# Document Template Filler MVP

Автоматическое заполнение DOCX шаблонов с использованием AI (OpenRouter API).

## Особенности

- 🤖 Автоматическое извлечение данных из документов с помощью AI
- 📄 Поддержка DOCX шаблонов и PDF/DOCX исходников
- 🔒 Анонимное использование без регистрации
- 📊 История обработки с экспортом в CSV/JSON
- 💰 Использование только бесплатных моделей OpenRouter
- 🚀 Максимальный размер файлов: 3 МБ

## Технологический стек

- **Frontend:** Next.js 14+, TypeScript, TailwindCSS, shadcn/ui
- **Backend:** Next.js API Routes
- **Database:** SQLite + Prisma ORM
- **AI:** OpenRouter API (бесплатные модели)
- **Libraries:** docxtemplater, pdf-parse, react-dropzone, zustand

## Установка

1. Клонируйте репозиторий:
```bash
git clone <repository-url>
cd document-template-filler
```

2. Установите зависимости:
```bash
npm install
```

3. Настройте базу данных:
```bash
npx prisma generate
npx prisma migrate dev
```

4. Запустите в режиме разработки:
```bash
npm run dev
```

5. Откройте [http://localhost:3000](http://localhost:3000)

## Использование

### 1. Настройка API ключа

- Получите бесплатный API ключ на [OpenRouter](https://openrouter.ai/)
- Введите ключ на главной странице
- Выберите бесплатную модель из списка

### 2. Обработка документов

1. **Загрузите DOCX шаблон** с плейсхолдерами в формате `{field_name}`
2. **Загрузите исходные документы** (PDF или DOCX) с данными
3. **Проверьте извлеченные данные** и отредактируйте при необходимости
4. **Скачайте готовый документ**

### 3. История

- Просмотрите все обработанные документы
- Экспортируйте историю в CSV или JSON
- Статистика по токенам и времени обработки

## Структура проекта

```
.
├── app/
│   ├── api/              # API endpoints
│   ├── history/          # История обработки
│   ├── layout.tsx
│   ├── page.tsx          # Главная страница
│   └── providers.tsx
├── components/
│   ├── ui/               # shadcn/ui компоненты
│   ├── ApiKeySetup.tsx   # Настройка API ключа
│   └── DocumentProcessor.tsx # Основной процессор
├── lib/
│   ├── prisma.ts         # Prisma client
│   ├── openrouter.ts     # OpenRouter API
│   ├── document-parser.ts # Парсинг документов
│   ├── file-validator.ts # Валидация файлов
│   ├── free-models.ts    # Список бесплатных моделей
│   ├── session.ts        # Управление сессиями
│   └── store.ts          # Zustand store
└── prisma/
    ├── schema.prisma     # Database schema
    └── migrations/
```

## API Endpoints

- `POST /api/validate-key` - Валидация OpenRouter API ключа
- `POST /api/upload` - Загрузка шаблона и извлечение плейсхолдеров
- `POST /api/extract` - Извлечение данных из исходных документов
- `POST /api/generate` - Генерация заполненного документа
- `GET /api/jobs?sessionId=` - Получение истории обработки
- `GET /api/export-history?sessionId=&format=` - Экспорт истории

## Бесплатные модели OpenRouter

- Meta Llama 3.2 3B Instruct
- Google Gemma 2 9B
- Mistral 7B Instruct
- Qwen 2 7B Instruct

## Deploy на Vercel

1. Push код в GitHub репозиторий
2. Импортируйте проект в Vercel
3. Добавьте environment variable:
   ```
   DATABASE_URL="file:./prisma/dev.db"
   ```
4. Deploy!

**Важно:** SQLite база будет сбрасываться при каждом redeploy. Для production рекомендуется использовать Vercel Postgres или другую облачную БД.

## Ограничения MVP

- Максимальный размер файла: 3 МБ
- Поддерживаемые форматы: PDF, DOCX
- Только бесплатные модели OpenRouter
- SQLite база (подходит для MVP, для production нужна миграция)
- Без авторизации пользователей

## Roadmap

### v1.1
- [ ] Миграция на PostgreSQL
- [ ] Batch processing
- [ ] Улучшенный UI/UX

### v2.0
- [ ] Авторизация пользователей
- [ ] OCR для сканированных документов
- [ ] Analytics dashboard
- [ ] API для интеграций

## Лицензия

MIT

## Поддержка

При возникновении проблем создайте issue в GitHub репозитории.
