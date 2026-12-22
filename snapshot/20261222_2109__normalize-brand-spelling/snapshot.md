# Iteration Snapshot

Date: 2026-12-22
Time: 21:09
Title: normalize-brand-spelling

---

## Goal

Убрать точку из названия бренда и сохранить регистр, принятый в каждом элементе интерфейса.

---

## What Was Done

- В README и заголовке страницы участника использовано написание «Ямолод».
- На экранах ведущего и участника, в доступном имени ссылки на старт и на двух вывесках в Canvas использовано «ЯМОЛОД».
- Сравнение с HEAD подтвердило, что в HTML и JavaScript изменились только строки с названием бренда.

---

## What Did NOT Work

Команда `python` указывала на недоступный исполняемый файл в WindowsApps. Прямой запуск Edge с `--dump-dom` не вернул результат. Для проверки использован локальный Python с Playwright из `.artifacts/qa/python`. В путь импорта добавлен каталог `tests` на время запуска.

---

## Files Changed

- `README.md`
- `index.html`
- `join.html`
- `src/world.js`
- `docs/architecture/current-state.md`
- `snapshot/20261222_2109__normalize-brand-spelling/snapshot.md`
- `snapshot/INDEX.md`

---

## Architecture Docs Updated

В `docs/architecture/current-state.md` зафиксированы оба варианта написания. Архитектурные инварианты и решения не изменились.

---

## Notes

На странице `http://127.0.0.1:8000/tests/` в Edge прошли 16 из 16 проверок движка.
Сценарий `tests/browser_check.py` успешно проверил оба маршрута, повторный запуск, три размера окна, мобильный диалог, полноэкранный режим и звук. Ошибок JavaScript не обнаружено.

---

## Next Possible Steps

Дополнительных изменений для исправления написания бренда не требуется.
